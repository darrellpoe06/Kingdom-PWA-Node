// L624 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll624-he-that-gathereth-by-labour-shall-increase-a-freight-broker.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll624-he-that-gathereth-by-labour-shall-increase-a-freight-broker',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 624,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 13:11', 'he that gathereth by labour shall increase'],
    ['Ecclesiastes 11:6', 'In the morning sow thy seed, and in the evening withhold not thine hand'],
    ['Proverbs 28:20', 'he that maketh haste to be rich shall not be innocent'],
    ['Proverbs 22:29', 'Seest thou a man diligent in his business? he shall stand before kings'],
    ['Proverbs 22:3', 'A prudent man foreseeth the evil, and hideth himself'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L624 — the method tested, the numbers counted, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('income figures stay the speakers’ claims, and the politician jab is left out', () => {
    expect(reader()).not.toMatch(/Trump|Big T\b/);
    expect(lesson.lesson).toMatch(/not a promise/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

