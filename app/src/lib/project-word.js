// =============================================================================
// project-word — a passage of the Word, made ready for the church screens
// (DR-2268)
// =============================================================================
// Darrell, 2026-12-23: "We also need to be able to project the Word on the
// screens in the church... So choose between slides and the actual Word...
// either way." The presenter could show slides and could not show a passage.
//
// PURE but for the one loader. A passage becomes a list of slides the room's
// screen already knows how to follow (TEACH_CHANNEL). The words are the edition's
// own, verbatim, from the Bible the app carries: a passage that does not resolve
// is refused, never guessed (DR-0076).
// =============================================================================
import { bookMeta, chapterCount, chapterVerses, parseRef, verseCount } from './bible-kjv.js';
import { loadVoiceBook, voiceSpansFor } from './scripture-voices.js';
import { segmentsForVerse } from './scripture-highlights.js';

/** What a hall can read from the back: a slide closes before it passes this many letters. */
export const LETTERS_PER_SLIDE = 230;

/** How much goes up at once, chosen by the one speaking (DR-2540). A section longer than a screen can hold goes on to the next. */
export const HOW_MUCH = Object.freeze([
  { key: 'one', name: 'One verse', letters: 1 },
  { key: 'some', name: 'As many as read well', letters: LETTERS_PER_SLIDE },
  { key: 'all', name: 'Whole section', letters: 900 },
]);

/** "John 3:16-18", "John 3:16", "Psalm 23", "Jude 6" → { book, chapter, from, to } or null. `to` null = to the end. */
export function parsePassage(text) {
  const s = String(text || '')
    .trim()
    .replace(/[\u2013\u2014]/g, '-');
  const p = parseRef(s);
  if (p) return { book: p.book, chapter: p.chapter, from: Math.min(p.v1, p.v2), to: Math.max(p.v1, p.v2) };
  const m = s.match(/^(.+?)\s+(\d+)$/);
  const book = bookMeta(m ? m[1] : s);
  if (!book) return null;
  const chapter = m ? Number(m[2]) : 1;
  return chapter >= 1 && chapter <= book.chapters.length ? { book: book.name, chapter, from: 1, to: null } : null;
}

const refOf = (book, chapter, a, b) => `${book} ${chapter}:${a}${b > a ? `\u2013${b}` : ''}`;

/** Verses into slides: whole verses together while they fit; a long verse stands alone and is never cut. */
export function pageVerses(verses = [], letters = LETTERS_PER_SLIDE) {
  const pages = [];
  let page = [];
  let size = 0;
  for (const x of verses) {
    const n = String(x.text || '').length;
    if (page.length && size + n > letters) {
      pages.push(page);
      page = [];
      size = 0;
    }
    page.push(x);
    size += n;
  }
  if (page.length) pages.push(page);
  return pages;
}

/** The slides for a run of verses. `voices` colors each speaker, the way the reader does. */
export function wordSlides({ book, chapter, verses = [], edition = 'kjv', voices = true, letters = LETTERS_PER_SLIDE, breakAt = 0 }) {
  // The verse that was tapped begins its own screen, with what came before it still behind (DR-2540).
  const pages = [...pageVerses(verses.filter((x) => x.v < breakAt), letters), ...pageVerses(verses.filter((x) => x.v >= breakAt), letters)];
  return pages.map((page, i) => ({
    type: 'slide',
    kind: 'word',
    title: refOf(book, chapter, page[0].v, page[page.length - 1].v),
    edition: edition.toUpperCase(),
    indexLabel: pages.length > 1 ? `${i + 1} of ${pages.length}` : '',
    // Which run of verses this screen was cut from, so whoever holds the screen can go on or back from it (DR-2575).
    set: { from: verses[0].v, to: verses.at(-1).v, letters, breakAt },
    verses: page.map(({ v, text }) => ({
      v,
      parts: segmentsForVerse(text, voices ? voiceSpansFor(`${book} ${chapter}:${v}`, text, edition) : []).map((s) => ({
        text: s.text,
        voice: s.style === 'none' ? '' : s.style,
      })),
    })),
  }));
}

/** Read a passage and make its slides. { ok, slides, passage } or { ok:false, reason }. */
export async function loadPassage(asked, { edition = 'kjv', voices = true, letters = LETTERS_PER_SLIDE, breakAt = 0 } = {}) {
  const passage = asked && typeof asked === 'object' ? { book: asked.book, chapter: asked.chapter, from: asked.from, to: asked.to } : parsePassage(asked);
  if (!passage) return { ok: false, reason: 'That is not a passage I can find. Try John 3:16-18 or Psalm 23.' };
  const all = await chapterVerses(passage.book, passage.chapter, edition);
  if (!all.length) return { ok: false, reason: `${passage.book} ${passage.chapter} did not load. Check the connection and try again.` };
  const verses = all.filter((x) => x.v >= passage.from && (passage.to === null || x.v <= passage.to));
  if (!verses.length) return { ok: false, reason: `${passage.book} ${passage.chapter} has ${all.length} verses.` };
  if (voices) await loadVoiceBook(passage.book, edition);
  return { ok: true, passage, slides: wordSlides({ ...passage, verses, edition, voices, letters, breakAt }) };
}

/**
 * The screen after this one, or before it (DR-2575). First the rest of the section it was cut from; past its end, the verses that
 * follow it, and then the next chapter. null at the two ends of a book. Used where only the screen itself is known: the wall.
 */
export async function stepSlide(slide, dir, load = loadPassage) {
  const p = slide?.kind === 'word' && !slide.big ? parsePassage(slide.title) : null;
  if (!p) return null;
  const edition = String(slide.edition || 'kjv').toLowerCase();
  const { from = 1, to = null, letters = LETTERS_PER_SLIDE, breakAt = 0 } = slide.set || { breakAt: p.from };
  const cut = async (more, at = 0) => {
    const got = await load({ book: p.book, chapter: p.chapter, ...more }, { edition, letters, breakAt: at });
    return got.ok ? got.slides : [];
  };
  const mine = await cut({ from, to }, breakAt);
  const here = mine.findIndex((s) => s.verses[0].v === p.from);
  // One that does not say what it was cut from is trusted only where it ends the same way.
  if (here >= 0 && mine[here].verses.at(-1).v === p.to && mine[here + dir]) return mine[here + dir];
  if (here < 0 && !mine.length) return null;
  const last = verseCount(p.book, p.chapter);
  if (dir > 0 && p.to < last) return (await cut({ from: p.to + 1, to: null }))[0] || null;
  if (dir < 0 && p.from > 1) return (await cut({ from: 1, to: p.from - 1 })).at(-1) || null;
  const chapter = p.chapter + dir;
  if (chapter < 1 || chapter > chapterCount(p.book)) return null;
  const next = await cut({ chapter, from: 1, to: null });
  return (dir > 0 ? next[0] : next.at(-1)) || null;
}
