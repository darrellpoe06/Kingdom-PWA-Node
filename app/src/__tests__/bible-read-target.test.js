import { describe, it, expect } from 'vitest';
import { bibleReadOwner, chapterAfter } from '../lib/bible-read-target.js';

describe('the Bible chapter as the reader’s reading (DR-2027)', () => {
  it('gives each chapter its own owner, so the reader sees the next one arrive', () => {
    expect(bibleReadOwner('John', 3)).not.toBe(bibleReadOwner('John', 4));
    expect(bibleReadOwner('John', 3, 'kjv')).not.toBe(bibleReadOwner('John', 3, 'asv'));
  });

  it('goes on to the next chapter in the book', () => {
    expect(chapterAfter('Genesis', 1)).toEqual({ book: 'Genesis', chapter: 2 });
  });

  it('crosses from the last chapter of a book into the next book', () => {
    expect(chapterAfter('Genesis', 50)).toEqual({ book: 'Exodus', chapter: 1 });
    expect(chapterAfter('Malachi', 4)).toEqual({ book: 'Matthew', chapter: 1 });
  });

  it('stops at the end of Revelation, and for a book or chapter it does not know', () => {
    expect(chapterAfter('Revelation', 22)).toBeNull();
    expect(chapterAfter('Enoch', 1)).toBeNull();
    expect(chapterAfter('Genesis', 99)).toBeNull();
  });
});
