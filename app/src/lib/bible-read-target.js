// =============================================================================
// bible-read-target — the Bible chapter as the app reader's reading (DR-2027)
// =============================================================================
// The Bible's Play button spoke the chapter through a plain reader of its own:
// stop and play, nothing else. Lessons hand their words to the one app reader,
// which carries pause, back and next, speed, the floating window, the lock
// screen and hands-free continue. These pure helpers let the Bible do the same:
// an owner key per chapter, and the chapter that follows, across book ends.
import { BIBLE_INDEX } from './bible-kjv.js';

/** The element that renders the chapter's verses; the reader maps it to follow along. */
export const BIBLE_READ_ELEMENT_ID = 'bible-chapter-verses';

/** The owner key of one chapter's reading. A new chapter is a new owner. */
export function bibleReadOwner(book, chapter, edition = 'kjv') {
  return `bible:${edition}:${book}:${chapter}`;
}

/**
 * The chapter after this one: the next in the book, else the first of the next
 * book, else null at the end of Revelation or for a book the index lacks.
 */
export function chapterAfter(book, chapter, index = BIBLE_INDEX) {
  const at = index.findIndex((b) => b.name === book);
  if (at < 0) return null;
  const count = index[at].chapters.length;
  const ch = Number(chapter);
  if (!Number.isInteger(ch) || ch < 1 || ch > count) return null;
  if (ch < count) return { book, chapter: ch + 1 };
  const nextBook = index[at + 1];
  return nextBook ? { book: nextBook.name, chapter: 1 } : null;
}

/**
 * A DOM range over characters [start, end) of an element's text, across its
 * text nodes (a verse is split into nodes by its color spans). null when the
 * span is empty or the element holds no such text.
 */
export function rangeInElement(el, start, end, doc = typeof document !== 'undefined' ? document : null) {
  if (!el || !doc || !(end > start)) return null;
  const walker = doc.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */);
  let pos = 0;
  let sNode = null;
  let sOff = 0;
  let eNode = null;
  let eOff = 0;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const len = n.nodeValue.length;
    if (!sNode && start < pos + len) {
      sNode = n;
      sOff = start - pos;
    }
    if (sNode && end <= pos + len) {
      eNode = n;
      eOff = end - pos;
      break;
    }
    pos += len;
  }
  if (!sNode || !eNode) return null;
  const r = doc.createRange();
  r.setStart(sNode, sOff);
  r.setEnd(eNode, eOff);
  return r;
}

/** About how long a device voice takes to say `text` at `rate`: the pace the words are lit at when the device gives no word marks. */
export const SPEAK_CHARS_PER_SECOND = 14;
export function estimatedSpeakMs(text, rate = 1) {
  const r = Number(rate) > 0 ? Number(rate) : 1;
  return Math.max(400, (String(text || '').length / (SPEAK_CHARS_PER_SECOND * r)) * 1000);
}
