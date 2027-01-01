// A service planned ahead for the church's wall (DR-2530, 0452). A plan is a list of parts. Each has what the wall shows, how long
// it is, and how it goes up: 'press' (somebody presses Next), 'time' (at its own time), 'after' (when the part before it is done).
import { supabase } from './supabase.js';
import { computeSchedule } from './service-program.js';

export const GOES = Object.freeze([
  { key: 'press', name: 'When somebody presses Next' },
  { key: 'time', name: 'By itself, at its time' },
  { key: 'after', name: 'By itself, when the part before it is done' },
]);
const MIN = 60000;
const mins = (p) => Math.max(0, Number(p?.minutes) || 0);
export const newId = () => (globalThis.crypto?.randomUUID?.() || `p${Date.now()}${Math.random().toString(36).slice(2, 8)}`).slice(0, 40);

const SEEN = 5 / 60;
/** Each part with the moment it is planned for. `look`: watched before the day, where each of a show is given time to be seen. */
export function timed(plan, look = false) {
  let at = new Date(plan?.starts_at).getTime();
  return (plan?.parts || []).map((p) => {
    const row = { ...p, at };
    if (!p.of || look) at += Math.max(mins(p), p.of ? SEEN : 0) * MIN; // a show takes its time from the part it is in (DR-2636)
    return row;
  });
}
/** What goes up next with nobody pressing, and when: the same rule as wall_due in the database. `run`: { part, since }. */
export function dueNext(plan, run) {
  const parts = timed(plan);
  const here = parts.findIndex((p) => p.id === run?.part);
  if (here < 0 || run.held) return null;
  const may = parts
    .map((p, n) =>
      n > here && p.goes === 'time'
        ? { part: p.id, at: p.at, n }
        : n === here + 1 && p.goes === 'after'
          ? { part: p.id, at: run.since + mins(parts[here]) * MIN, n }
          : null
    )
    .filter(Boolean);
  return may.sort((a, b) => a.at - b.at || a.n - b.n)[0] || null;
}
/** Where a run is by `now`, when nobody has pressed anything since. Used by the wall when the internet is away, and to watch it ahead. */
export function runTo(plan, run, now) {
  let at = run;
  for (let i = 0; i < 200; i++) {
    const d = dueNext(plan, at);
    if (!d || d.at > now) break;
    at = { ...at, part: d.part, since: d.at };
  }
  return at;
}
export const stepFrom = (plan, part, by) => {
  const parts = plan?.parts || [];
  const n = parts.findIndex((p) => p.id === part) + by;
  return parts[n]?.id || null;
};
/** What is on the wall at a part: its own, or the last one before it that had something. A video starts when its part does. */
export function sceneAt(plan, run) {
  const parts = plan?.parts || [];
  for (let n = parts.findIndex((p) => p.id === run?.part); n >= 0; n--)
    if (parts[n].scene)
      return ['video', 'film'].includes(parts[n].scene.kind)
        ? { ...parts[n].scene, playing: true, from: parts[n].scene.from || 0, since: run.since }
        : parts[n].scene;
  return { kind: 'welcome' };
}

/** A plan's parts from the Order of Service: the same lines and minutes. What was already chosen for a line stays with it. */
export function partsFrom(segments, had = []) {
  const kept = new Map(had.filter((p) => p.line).map((p) => [p.line, p]));
  const lines = computeSchedule(segments, null).map((s) => {
    const was = kept.get(s.id);
    return {
      goes: 'press',
      scene: null,
      ...was,
      id: was?.id || newId(),
      line: s.id,
      title: String(s.title || 'Part').slice(0, 200),
      minutes: Math.min(999, mins({ minutes: s.plannedMinutes })),
    };
  });
  // Parts somebody added themselves keep their place after the line they followed.
  had.forEach((p, n) => {
    if (p.line) return;
    const before = had
      .slice(0, n)
      .reverse()
      .find((x) => lines.some((l) => l.id === x.id));
    lines.splice(before ? lines.findIndex((l) => l.id === before.id) + 1 : 0, 0, p);
  });
  return lines;
}
export const sameLines = (a, b) => JSON.stringify(a.map((p) => [p.line, p.title, p.minutes])) === JSON.stringify(b.map((p) => [p.line, p.title, p.minutes]));

/** Every picture a plan needs, so the wall has them before the day. */
export const picturesOf = (plan) => [
  ...new Set((plan?.parts || []).filter((p) => p.scene?.kind === 'picture').map((p) => (p.scene.piece ? `piece:${p.scene.piece}` : `src:${p.scene.src}`))),
];

const COLS = 'id, program_id, name, starts_at, parts, by_itself, began_at, version';
export async function loadPlans(instance) {
  try {
    const { data, error } = await supabase
      .from('church_wall_plans')
      .select(COLS)
      .eq('instance_id', instance)
      .order('starts_at', { ascending: false })
      .limit(60);
    return error ? null : data;
  } catch {
    return null;
  }
}
/** Saves, unless somebody else changed it after this one was read: { ok, row } or { ok: false, stale }. */
export async function savePlan(instance, plan) {
  const { id, version, program_id = null, name, starts_at, parts, by_itself = false } = plan;
  const row = { program_id, name, starts_at, parts, by_itself };
  try {
    const t = supabase.from('church_wall_plans');
    const { data, error } = id
      ? await t.update(row).eq('id', id).eq('version', version).select(COLS)
      : await t.insert({ ...row, instance_id: instance }).select(COLS);
    if (error) return { ok: false };
    return data?.length ? { ok: true, row: data[0] } : { ok: false, stale: true };
  } catch {
    return { ok: false };
  }
}
export async function removePlan(id) {
  const { error } = await supabase.from('church_wall_plans').delete().eq('id', id);
  return !error;
}
