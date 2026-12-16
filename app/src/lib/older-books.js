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
    line: 'Fourteen books the 1611 King James Bible printed between the Testaments. They are not part of the 66.',
    year: 1611,
    license: LICENSE.PUBLIC_DOMAIN,
    source: 'King James Version with Apocrypha, public domain (seven1m/open-bibles, eng-kjv.osis.xml)',
    partOfThe66: false,
    books: INDEX,
  },
];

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
