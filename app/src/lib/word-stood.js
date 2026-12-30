// The scriptures put up while speaking join the ones the lesson stands on (DR-2541).
//
// Darrell 2026-12-30: "the scriptures that we actually put in... while we're live... we should have the option of adding those as well or
// leaving them out... at the end we see all the scriptures we referenced and we stood on, on the right in a list".
import { parsePassage } from './project-word.js';
import { nameOf } from './word-lineup.js';

/** Verse after verse of one chapter is one line, "Matthew 5:17-20", not four. */
export function addStood(list, title) {
  const p = parsePassage(title);
  if (!p) return list;
  const to = p.to || p.from;
  const n = list.findIndex((x) => x.book === p.book && x.chapter === p.chapter && p.from <= x.to + 1 && to >= x.from - 1);
  if (n < 0) return [...list, { book: p.book, chapter: p.chapter, from: p.from, to }];
  const x = list[n];
  if (p.from >= x.from && to <= x.to) return list;
  return list.map((y, i) => (i === n ? { ...x, from: Math.min(x.from, p.from), to: Math.max(x.to, to) } : y));
}
export const leaveOut = (list, title) => {
  const p = parsePassage(title);
  return p ? list.filter((x) => !(x.book === p.book && x.chapter === p.chapter && p.from >= x.from && p.from <= x.to)) : list;
};
const plain = (r) => String(r).replace(/[\u2013\u2014]/g, '-');
/** The lesson's slide with those in its list. */
export function withStood(slide, stood) {
  if (!slide || slide.kind === 'word') return slide; // the Word has the whole screen; its list comes at the end
  const own = slide.scripturesSoFar || [];
  const have = new Set([...own, ...(slide.refList || [])].map(plain));
  const more = stood.map(nameOf).filter((r) => !have.has(plain(r)));
  if (!more.length) return slide;
  const last = String(slide.id || '').endsWith('-recap');
  return {
    ...slide,
    scripturesSoFar: [...own, ...more],
    scripturesTotal: (slide.scripturesTotal || own.length) + more.length,
    scripturesAll: [...(slide.scripturesAll || own), ...more],
    ...(last && more.length ? { refList: [...(slide.refList || []), ...more] } : {}),
  };
}
