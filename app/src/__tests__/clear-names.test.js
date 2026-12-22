// DR-2183 -- a reader meets the name they know, and the quotation keeps its letters.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CLEAR_NAMES, withClearNames, sayClearNames } from '../lib/clear-names.js';
import { toSpokenForm } from '../lib/speech-text.js';
import { readingTextFor } from '../components/learn-studio/LessonExperience.jsx';

const NT =
  'Matthew Mark Luke John Acts Romans 1Corinthians 2Corinthians Galatians Ephesians Philippians Colossians 1Thessalonians 2Thessalonians 1Timothy 2Timothy Titus Philemon Hebrews James 1Peter 2Peter 1John 2John 3John Jude Revelation'.split(
    ' '
  );
const chapters = (edition, book) =>
  JSON.parse(readFileSync(join(__dirname, '..', '..', 'public', 'bible', edition, `${book}.json`), 'utf8')).chapters;

/** Every KJV New Testament verse with an old spelling, beside the same verse in the WEB. */
function versesWith(names) {
  const seen = Object.fromEntries(Object.keys(names).map((k) => [k, 0]));
  const wrong = [];
  for (const book of NT) {
    const kjv = chapters('kjv', book);
    const web = chapters('web', book);
    kjv.forEach((verses, c) =>
      verses.forEach((verse, v) => {
        for (const [old, known] of Object.entries(names)) {
          if (!new RegExp(`\\b${old}\\b`).test(verse)) continue;
          seen[old] += 1;
          if (!new RegExp(`\\b${known}\\b`).test(web[c][v] || '')) wrong.push(`${book} ${c + 1}:${v + 1} ${old} -> ${known}`);
        }
      })
    );
  }
  return { seen, wrong };
}

describe('every pair is proven by the Word on disk', () => {
  const { seen, wrong } = versesWith(CLEAR_NAMES);
  it('the clear translation prints the known name in every verse that holds the old one', () => {
    expect(wrong).toEqual([]);
  });
  it('every old spelling really occurs, so no pair is idle', () => {
    expect(Object.keys(seen).filter((k) => seen[k] === 0)).toEqual([]);
  });
  it('PROVEN TO CATCH: a wrong pair is refused', () => {
    expect(versesWith({ Noe: 'Moses' }).wrong.length).toBeGreaterThan(0);
  });
});

describe('the screen', () => {
  const quote = '"But as the days of Noe were, so shall also the coming of the Son of man be." (Matthew 24:37)';
  it('sets the known name beside the old one', () => {
    expect(withClearNames(quote)).toContain('the days of Noe [Noah] were');
  });
  it('changes nothing else: without the brackets the quotation is letter for letter', () => {
    expect(withClearNames(quote).replace(/ \[[A-Z][a-z]+\]/g, '')).toBe(quote);
  });
  it('is safe to run twice', () => {
    expect(withClearNames(withClearNames(quote))).toBe(withClearNames(quote));
  });
  it('leaves a person in a story and an Old Testament quotation alone', () => {
    const story = 'Elias and Jonas walked home. "Core strength," said Marcus (the coach).';
    expect(withClearNames(story)).toBe(story);
    const ot = '"The words of Agur" (Proverbs 30:1) and "Core" (Numbers 16:1)';
    expect(withClearNames(ot)).toBe(ot);
  });
  it('reaches the lesson text the reader opens', () => {
    expect(readingTextFor({ id: 'x', title: 'T', lesson: `THE WORD FIRST. ${quote}` }, 'adult')).toContain('Noe [Noah]');
  });
});

describe('the voice', () => {
  it('says only the known name', () => {
    expect(sayClearNames('"until the day that Noe [Noah] entered into the ark"')).toBe('"until the day that Noah entered into the ark"');
    expect(toSpokenForm('But as the days of Noe were')).toBe('But as the days of Noah were');
  });
  it('still says a storyteller name as written', () => {
    expect(sayClearNames('Elias sat with Jonas.')).toBe('Elias sat with Jonas.');
  });
});
