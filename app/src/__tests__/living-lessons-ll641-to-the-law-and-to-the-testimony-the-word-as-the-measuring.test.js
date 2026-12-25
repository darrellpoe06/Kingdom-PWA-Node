// L641 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll641-to-the-law-and-to-the-testimony-the-word-as-the-measuring.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll641-to-the-law-and-to-the-testimony-the-word-as-the-measuring',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 641,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 8:20', 'To the law and to the testimony'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['Matthew 22:21', 'Render therefore unto Caesar the things which are Caesar’s'],
    ['John 18:36', 'My kingdom is not of this world'],
    ['Matthew 5:44', 'Love your enemies'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L641 — the measuring stick, the clips weighed, no party His side, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('what was sent is worked, no party is named His side, and the panel claims stay reported', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/WHAT WAS SENT/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/no party or candidate is named Yahweh’s side/);
    expect(lesson.lesson).toMatch(/it judges no people/);
    expect(reader()).not.toMatch(/\b(Democrat|Republican)s?\b/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

