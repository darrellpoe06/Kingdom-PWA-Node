// older-book-link -- the timeline opens an older book where it is read (DR-1945).
//
// The same road a lesson takes to the Bible (bible-timeline-link): a plain
// address to the Scripture room, and one sessionStorage entry naming the book,
// which the room peeks at to choose its tab and the shelf reads once and
// clears. Storage that throws just means the Scripture room opens as always.
import { bibleHref } from './bible-timeline-link.js';

export const OLDER_BOOK_KEY = 'poetech.older.openBook';

const store = (s) => s || (typeof window !== 'undefined' ? window.sessionStorage : null);

/** The address of the Scripture room, where the older-books tab lives. */
export const olderBookHref = bibleHref;

/** Ask the next Scripture mount to open the older books at `file`. */
export function requestOlderBook(file, s) {
  try {
    if (file) store(s).setItem(OLDER_BOOK_KEY, String(file));
  } catch {
    /* storage blocked: the room still opens */
  }
}

/** The wished-for book without clearing it, or null. */
export function peekOlderBookRequest(s) {
  try {
    return store(s).getItem(OLDER_BOOK_KEY) || null;
  } catch {
    return null;
  }
}

/** Read and clear the wish: the book's file name, or null. */
export function takeOlderBookRequest(s) {
  try {
    const v = store(s).getItem(OLDER_BOOK_KEY);
    if (v != null) store(s).removeItem(OLDER_BOOK_KEY);
    return v || null;
  } catch {
    return null;
  }
}
