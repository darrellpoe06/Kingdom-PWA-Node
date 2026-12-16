// =============================================================================
// older-books -- the books earlier Bibles printed beside the 66, on their own
// shelf (DR-1925). Darrell 2026-12-15 asked for them in the house, kept
// separate, so the two can be compared here.
// =============================================================================
// WHAT THIS IS: the fourteen books the 1611 King James Bible printed between
// the Testaments, verbatim, from a public-domain source.
//
// WHAT THIS IS NOT: the Word. The house position stands (DR-1234): doctrine
// rests on the 66; these are shown and compared, never taught as the Word.
// So this shelf is not in bible-editions.js, not in bible-kjv-index.json and
// not under app/public/bible/kjv. The Bible loader cannot resolve one of these
// books, and a test holds that line.
//
// First Enoch and Jubilees are not here. They were never in an English Bible;
// the Ethiopian canon keeps them. They join this shelf when a clean
// public-domain text is sourced (DR-1925, re-review dated there).
// =============================================================================
import INDEX from './older-books-index.json';
import { LICENSE } from './bible-editions.js';

export const OLDER_SHELVES = [
  {
    id: 'apocrypha-kjv',
    label: 'The Apocrypha of the 1611',
    line: 'Fourteen books the 1611 King James Bible printed between the Testaments, each marked for what it is. They are not part of the 66.',
    year: 1611,
    license: LICENSE.PUBLIC_DOMAIN,
    source: 'King James Version with Apocrypha, public domain (seven1m/open-bibles, eng-kjv.osis.xml)',
    partOfThe66: false,
    books: INDEX,
  },
];

// What each book is, in a line (DR-1934; Darrell 2026-12-15: not the known
// fakes passed off as true; historical documents and the understanding of
// timelines; keep them all and let them explain themselves, the Word first).
// `kind` sorts the shelf. `basis` says how the line is known: 'text' is read
// from the book or from the 1611's own printed note; 'general' is general
// knowledge that was not fetched from a source in this build (DR-0076).
export const OLDER_KINDS = [
  { id: 'history', label: 'History and a named writer', line: 'These say what they are and where they come from. Read them for the years between Malachi and Matthew.' },
  { id: 'addition', label: 'Additions the Hebrew does not hold', line: 'Printed beside Daniel and Esther. The Hebrew books do not hold them.' },
  { id: 'borrowed', label: 'Written under another man\u2019s name', line: 'Each speaks in the name of a man of the 66 and was written long after him. Read them knowing that.' },
  { id: 'tale', label: 'Tales', line: 'Stories, not records of events. One carries a plain error of history.' },
];

export const OLDER_NOTES = {
  '1Maccabees': { kind: 'history', basis: 'text', note: 'The revolt against Antiochus Epiphanes and the years after, about 175 to 134 BC. It points to the chronicles it draws on (16:24).' },
  '2Maccabees': { kind: 'history', basis: 'text', note: 'The same years told again, about 180 to 161 BC. It says of itself that it shortens five books by Jason of Cyrene into one (2:23).' },
  Ecclesiasticus: { kind: 'history', basis: 'text', note: 'Sayings of Jesus the son of Sirach, about 180 BC. Its own prologue names the writer and the grandson who carried it into Greek.' },
  '1Esdras': { kind: 'history', basis: 'general', note: 'A retelling in Greek of what Chronicles, Ezra and Nehemiah already hold. Read it beside them.' },
  Susanna: { kind: 'addition', basis: 'text', note: 'The 1611 prints its own note: set apart from the beginning of Daniel because it is not in the Hebrew.' },
  BelAndTheDragon: { kind: 'addition', basis: 'text', note: 'The 1611 prints its own note: cut off from the end of Daniel. Its note on Susanna says this one is not in the Hebrew either.' },
  SongOfTheThreeChildren: { kind: 'addition', basis: 'general', note: 'An addition to Daniel 3 that the Hebrew and Aramaic text does not hold.' },
  RestOfEsther: { kind: 'addition', basis: 'general', note: 'Additions in Greek that the Hebrew book of Esther does not hold.' },
  WisdomOfSolomon: { kind: 'borrowed', basis: 'general', note: 'It speaks in the voice of Solomon (9:7-8) and was written in Greek long after him.' },
  '2Esdras': { kind: 'borrowed', basis: 'general', note: 'Visions written under the name of Ezra long after Ezra.' },
  Baruch: { kind: 'borrowed', basis: 'general', note: 'Written under the names of Baruch and Jeremiah long after them. Its sixth chapter is the Epistle of Jeremy.' },
  PrayerOfManasses: { kind: 'borrowed', basis: 'general', note: 'A prayer written under the name of Manasseh long after him. 2 Chronicles 33:18 says he prayed; it does not give these words.' },
  Judith: { kind: 'tale', basis: 'text', note: 'It opens with Nabuchodonosor reigning in Nineve (Judith 1:1). The 66 name him king of Babylon (2 Kings 24:1).' },
  Tobit: { kind: 'tale', basis: 'general', note: 'A tale of a family in exile, not a record of events.' },
};

export function olderNote(file) {
  return OLDER_NOTES[file] || null;
}

export const OLDER_BOOK_COUNT = OLDER_SHELVES.reduce((n, s) => n + s.books.length, 0);

const fold = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

export function olderBookMeta(nameOrFile, shelfId = 'apocrypha-kjv') {
  const shelf = OLDER_SHELVES.find((s) => s.id === shelfId);
  if (!shelf) return null;
  const q = fold(nameOrFile);
  if (!q) return null;
  const book = shelf.books.find((b) => fold(b.file) === q || fold(b.name) === q);
  return book ? { ...book, shelf: shelf.id } : null;
}

const BASE = (() => {
  try {
    return (import.meta && import.meta.env && import.meta.env.BASE_URL) || '/';
  } catch {
    return '/';
  }
})();

let fetcher = typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null;
// Test seam: inject a fetcher (or null to reset to the global).
export function __setOlderBooksFetcher(fn) {
  fetcher = fn || (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null);
}

const cache = new Map();
const LOAD_TIMEOUT_MS = 15000;

// One book of the shelf, or null on any miss. Fails soft and never hangs: a
// fetch that has not answered in fifteen seconds is abandoned.
export async function loadOlderBook(nameOrFile, shelfId = 'apocrypha-kjv') {
  const meta = olderBookMeta(nameOrFile, shelfId);
  if (!meta || !fetcher) return null;
  const key = `${meta.shelf}/${meta.file}`;
  if (cache.has(key)) return cache.get(key);
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), LOAD_TIMEOUT_MS) : null;
  try {
    const res = await fetcher(`${BASE}bible/${meta.shelf}/${meta.file}.json`, ctl ? { signal: ctl.signal } : undefined);
    if (!res || !res.ok) return null;
    const data = await res.json();
    if (!data || !Array.isArray(data.chapters)) return null;
    cache.set(key, data);
    return data;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// The verses of a chapter as [{ v, text }], numbered as the book numbers them
// (the Rest of Esther opens at chapter 10, verse 4), or [] on any miss.
export async function olderChapterVerses(nameOrFile, chapter, shelfId = 'apocrypha-kjv') {
  const book = await loadOlderBook(nameOrFile, shelfId);
  if (!book) return [];
  const first = Number(book.firstChapter) || 1;
  const rows = book.chapters[Number(chapter) - first];
  if (!rows) return [];
  const start = Number((book.verseStarts || {})[String(chapter)]) || 1;
  return rows.map((text, i) => ({ v: start + i, text }));
}

// A plain citation for a verse of the shelf, never styled as a Scripture cite.
export function olderCite(nameOrFile, chapter, verse, shelfId = 'apocrypha-kjv') {
  const meta = olderBookMeta(nameOrFile, shelfId);
  const shelf = OLDER_SHELVES.find((s) => s.id === shelfId);
  if (!meta || !shelf) return '';
  return `${meta.name} ${chapter}:${verse} (${shelf.label}; not part of the 66)`;
}
