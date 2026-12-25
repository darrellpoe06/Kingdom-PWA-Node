// L630 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll630-treasures-of-wickedness-profit-nothing-the-chitlin-circuit-a.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll630-treasures-of-wickedness-profit-nothing-the-chitlin-circuit-a',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 630,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 10:2', 'Treasures of wickedness profit nothing: but righteousness delivereth from death.'],
    ['Nehemiah 2:18', 'Let us rise up and build.'],
    ['Proverbs 3:27', 'Withhold not good from them to whom it is due, when it is in the power of thine hand to do it.'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Romans 13:7', 'tribute to whom tribute is due'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L630 — the foundation weighed, the door held open, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the vampires stay a figure of speech and the exclusion is named without blaming a people', () => {
    expect(lesson.lesson).toMatch(/is a figure of speech/);
    expect(lesson.lesson).toMatch(/not in any people as a whole/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
