// A child's lesson as pages with big numbers (DR-2398). Pure.
//
// Darrell 2026-12-25, on a kids' lesson: "It needs to be intuitive. The read to me should be
// at the top... It should actually work well, especially for children... big on the number."
// The page cut the words every 45 words and numbered the cuts, beside the lesson's own
// numbered points, so a child saw "Step 4 of 10" and a "2" together. Here a page turns where
// the lesson's own points begin, a long point turns again, and the page is the only number.
// Not one word is changed or left out (kids-read-to-me.test.jsx reads every lesson back).
import { formatLessonText } from '../lesson-format.js';
import { withClearNames } from '../clear-names.js';
import { referencesIn } from '../verse-refs.js';

/** The most words on one page, by age. A single long sentence may go over. */
export const PAGE_WORDS = Object.freeze({ little: 45, child: 70, youth: 100, teen: 130 });
/** Read aloud to a child, words a minute; for "about N minutes" only. */
const ALOUD = 130;
const TALK = /^\s*TALK ABOUT IT TOGETHER\b/;

const count = (t) =>
  String(t || '')
    .split(/\s+/)
    .filter(Boolean).length;
export const aboutMinutes = (words) => Math.max(1, Math.round(words / ALOUD));

/** { pages, talk }: the lesson's pages, and the talk-together part that is opened on its own. */
export function lessonCards(text, band = 'child') {
  const max = PAGE_WORDS[band] || PAGE_WORDS.child;
  const { items } = formatLessonText(withClearNames(String(text || '')));
  const seam = items.findIndex((it) => TALK.test(it.text));
  const read = seam < 0 ? items : items.slice(0, seam);
  const talk =
    seam < 0
      ? ''
      : items
          .slice(seam)
          .map((it) => it.text)
          .join(' ');
  const points = [];
  for (const it of read) {
    if (it.kind === 'heading' || !points.length) points.push({ heading: it.kind === 'heading' ? it.text : '', lines: [] });
    if (it.kind !== 'heading') points[points.length - 1].lines.push(it.text);
  }
  const pages = [];
  for (const p of points) {
    const parts = [[]];
    let words = count(p.heading);
    for (const line of p.lines) {
      const w = count(line);
      if (parts[parts.length - 1].length && words + w > max) {
        parts.push([]);
        words = 0;
      }
      parts[parts.length - 1].push(line);
      words += w;
    }
    parts.forEach((lines, i) => {
      const heading = i === 0 ? p.heading : '';
      const all = [heading, ...lines].filter(Boolean).join(' ');
      pages.push({ kind: 'page', heading, text: all, refs: referencesIn(all) });
    });
  }
  return { pages, talk };
}
