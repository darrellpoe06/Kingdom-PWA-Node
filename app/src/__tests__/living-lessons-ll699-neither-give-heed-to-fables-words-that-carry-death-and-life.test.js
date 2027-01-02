// L699 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll699-neither-give-heed-to-fables-words-that-carry-death-and-life.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll699-neither-give-heed-to-fables-words-that-carry-death-and-life',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 699,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Timothy 1:4', 'Neither give heed to fables'],
    ['Proverbs 18:21', 'Death and life are in the power of the tongue'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
    ['Matthew 5:37', 'Yea, yea; Nay, nay'],
    ['Proverbs 30:5', 'Every word of God is pure'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L699 — words that carry death and life, fables refused, and the record checked', () => {
  it('every band carries the tongue, the fable refused and the claim proved', () => {
    for (const t of bands()) {
      expect(t).toContain('Death and life are in the power of the tongue');
      expect(t).toContain('Neither give heed to fables');
      expect(t).toContain('Prove all things; hold fast that which is good');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('corrects the checked claims plainly', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      expect(t).toMatch(/railing that (divided|split) a medieval courtroom/);
      expect(t).toMatch(/1724/);
      expect(t).toMatch(/freezes at 32/);
      expect(t).toMatch(/straw-man theory/);
      expect(t).toMatch(/Latin testis, a witness/);
    }
  });

  it('never repeats the crude claims, and keeps false gods lowercase in our voice', () => {
    expect(reader()).not.toMatch(/testic|phallic|penis|Saturn\b|Satan\b/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L626', 'L591', 'L397']) expect(lesson.lesson).toContain(id);
  });
});
