// The lesson's own scriptures, lined up for the screen from the beginning (DR-2550).
// Darrell 2026-12-30: "We already have the scriptures and the verses inside the lessons. Why wouldn't they sync up inside here, and we
// can just edit if we wanted to live... it should be done from the beginning." What is taken out or added is kept on this device, by lesson.
import { refPassages } from './ref-lines.js';
import { nameOf } from './word-lineup.js';

const KEY = 'poetech.lesson.lineup.';
const same = (a, b) => nameOf(a) === nameOf(b);
const holds = (a, b) => a.book === b.book && a.chapter === b.chapter && a.from <= b.from && a.to >= b.to;

/** refsByPart: one list of references for each part, in order → passages in order, each once, with the part it comes in. */
export function lessonLineup(refsByPart = [], edits = {}) {
  const out = [];
  refsByPart.forEach((refs, part) => {
    for (const p of refPassages(refs)) if (!out.some((x) => holds(x, p))) out.push({ ...p, part });
  });
  // One that was changed stands where it stood.
  const kept = out
    .filter((x) => !(edits.out || []).includes(nameOf(x)))
    .map((x) => (edits.swap?.[nameOf(x)] ? { ...edits.swap[nameOf(x)], part: x.part, was: nameOf(x) } : x));
  for (const x of edits.add || []) {
    if (kept.some((y) => same(x, y))) continue;
    const after = kept.findLastIndex((y) => y.part <= x.part);
    kept.splice(after + 1, 0, { ...x, extra: true });
  }
  return kept;
}
export function readEdits(id, store) {
  try {
    const e = JSON.parse((store || window.localStorage).getItem(KEY + id) || '{}');
    const good = (x) => x && typeof x.book === 'string' && x.chapter > 0 && x.from > 0 && x.to >= x.from;
    return {
      out: (Array.isArray(e.out) ? e.out : []).filter((x) => typeof x === 'string'),
      add: (Array.isArray(e.add) ? e.add : []).filter((x) => good(x) && x.part >= 0),
      swap: Object.fromEntries(Object.entries(e.swap || {}).filter(([, x]) => good(x))),
    };
  } catch {
    return { out: [], add: [], swap: {} };
  }
}
export function keepEdits(id, edits, store) {
  try {
    (store || window.localStorage).setItem(KEY + id, JSON.stringify(edits));
  } catch {
    /* a private window keeps it until it is closed */
  }
  return edits;
}
export const takeOut = (e, x) => (x.extra ? { ...e, add: e.add.filter((y) => !same(x, y)) } : { ...e, out: [...e.out, x.was || nameOf(x)] });
export const addTo = (e, p, part) => {
  const x = { book: p.book, chapter: p.chapter, from: p.from, to: p.to, part };
  return e.out.includes(nameOf(x)) ? { ...e, out: e.out.filter((n) => n !== nameOf(x)) } : { ...e, add: [...e.add.filter((y) => !same(x, y)), x] };
};
export const isUp = (x, up) => !!up && x.book === up.book && x.chapter === up.chapter && up.from >= x.from && up.from <= x.to;
/** A different verse in the same place. */
export const changeTo = (e, x, p) => {
  const to = { book: p.book, chapter: p.chapter, from: p.from, to: p.to };
  if (x.extra) return { ...e, add: e.add.map((y) => (same(x, y) ? { ...to, part: y.part } : y)) };
  const { [x.was || nameOf(x)]: _was, ...rest } = e.swap || {};
  return { ...e, swap: (x.was || nameOf(x)) === nameOf(to) ? rest : { ...rest, [x.was || nameOf(x)]: to } };
};
export const changesIn = (e) => (e ? e.out.length + e.add.length + Object.keys(e.swap || {}).length : 0);
