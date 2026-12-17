// The house voice's audio has no word timings; the page finds the word from how
// far through the sentence's clip the voice is, so every word is lit in order
// rather than the whole sentence at once (DR-2027).
import { describe, it, expect } from 'vitest';
import { charIndexAtFraction } from '../lib/read-follow.js';

const SENTENCE = 'In the beginning God created the heaven and the earth.';
const wordStarts = (t) => [...t.matchAll(/\S+/g)].map((m) => m.index);

describe('the word being spoken, from the clip’s progress', () => {
  it('starts on the first word and ends on the last', () => {
    expect(charIndexAtFraction(SENTENCE, 0)).toBe(0);
    expect(charIndexAtFraction(SENTENCE, 1)).toBe(SENTENCE.lastIndexOf('earth.'));
  });

  it('always lands on the start of a word', () => {
    const starts = new Set(wordStarts(SENTENCE));
    for (let f = 0; f <= 1.0001; f += 0.01) expect(starts.has(charIndexAtFraction(SENTENCE, f))).toBe(true);
  });

  it('never moves backward and passes through every word', () => {
    const seen = [];
    for (let f = 0; f <= 1.0001; f += 0.005) {
      const at = charIndexAtFraction(SENTENCE, f);
      if (seen.length) expect(at).toBeGreaterThanOrEqual(seen[seen.length - 1]);
      if (seen[seen.length - 1] !== at) seen.push(at);
    }
    expect(seen).toEqual(wordStarts(SENTENCE));
  });

  it('gives a breath to punctuation, so the word after a comma is reached later', () => {
    const plain = 'One two three four';
    const paused = 'One, two three four';
    const wordAt = (t, f) => t.slice(charIndexAtFraction(t, f)).split(' ')[0];
    expect(wordAt(plain, 0.3)).toBe('two');
    expect(wordAt(paused, 0.3)).toBe('One,');
  });

  it('has nothing to light for empty text, and clamps a fraction out of range', () => {
    expect(charIndexAtFraction('', 0.5)).toBe(-1);
    expect(charIndexAtFraction(SENTENCE, -3)).toBe(0);
    expect(charIndexAtFraction(SENTENCE, 9)).toBe(SENTENCE.lastIndexOf('earth.'));
  });
});
