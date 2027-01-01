// The pictures and videos that go one after another inside one part of a service (DR-2636). Pure.
import { newId } from './church-wall-plan.js';

export const STEADY = 'press';
const MOST = 200; // what a plan holds (0452)
const minutes = (s) => Math.round((s / 60) * 100) / 100;
/** How long one stays before the next goes up by itself: a video plays to its end, unless it plays over and over. */
const stays = (scene, pace) => (pace === STEADY ? 0 : minutes(scene?.kind === 'film' && !scene.loop && scene.seconds ? scene.seconds : pace));
/** 'Slide2' before 'Slide10', the way a person counts. */
export const byName = (files) => [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

/** 'press', or how many seconds each one stays. */
export const paceOf = (show) => {
  const auto = show.slice(1).some((p) => p.goes === 'after');
  if (!auto) return STEADY;
  const one = show.find((p) => p.scene?.kind !== 'film' || p.scene.loop) || show[0];
  return Number(one.pace) || Math.round((Number(one.minutes) || 0.13) * 60) || 8;
};
/** The first waits for Next like any part; the ones after it follow the pace. */
export function setPace(parts, of, pace) {
  let n = 0;
  return parts.map((p) => {
    if (p.of !== of) return p;
    n += 1;
    return { ...p, goes: pace === STEADY || n === 1 ? 'press' : 'after', minutes: stays(p.scene, pace), pace: pace === STEADY ? 0 : pace };
  });
}
export function addToShow(parts, of, scenes, pace = STEADY) {
  const last = parts.reduce((at, p, n) => (p.id === of || p.of === of ? n : at), -1);
  if (last < 0) return parts;
  const more = scenes.slice(0, MOST - parts.length).map((scene) => ({ id: newId(), of, title: scene.title || 'Picture', minutes: 0, goes: 'press', scene }));
  return setPace([...parts.slice(0, last + 1), ...more, ...parts.slice(last + 1)], of, pace);
}
/** A part moves, and goes, with its show. `by`: -1 or 1. */
export function moveWhole(parts, id, by) {
  const groups = [];
  parts.forEach((p) => (p.of && groups.some((g) => g[0].id === p.of) ? groups.find((g) => g[0].id === p.of).push(p) : groups.push([p])));
  const n = groups.findIndex((g) => g[0].id === id);
  if (n < 0 || !groups[n + by]) return parts;
  [groups[n], groups[n + by]] = [groups[n + by], groups[n]];
  return groups.flat();
}
export const withoutPart = (parts, id) => parts.filter((p) => p.id !== id && p.of !== id);
/** Every video file a plan needs, so the wall has them before the day. */
export const filmsOf = (plan) => [...new Set((plan?.parts || []).filter((p) => p.scene?.kind === 'film').map((p) => p.scene.piece))];
