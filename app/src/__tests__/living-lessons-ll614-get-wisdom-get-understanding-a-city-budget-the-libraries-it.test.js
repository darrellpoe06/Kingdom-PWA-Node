// L614 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll614-get-wisdom-get-understanding-a-city-budget-the-libraries-it.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll614-get-wisdom-get-understanding-a-city-budget-the-libraries-it',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 614,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 4:7', 'Wisdom is the principal thing; therefore get wisdom'],
    ['Proverbs 29:14', 'The king that faithfully judgeth the poor, his throne shall be established for ever'],
    ['Exodus 23:8', 'the gift blindeth the wise'],
    ['Luke 18:1', 'men ought always to pray, and not to faint'],
    ['Proverbs 29:4', 'The king by judgment establisheth the land'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L614 — the numbers tested, the principle taught, both sides heard, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/dropped|changed the plan/);
    }
  });
  it('the donor is named as the record spells him, Hosea is kept in its setting, and the profanity is not repeated', () => {
    expect(reader()).not.toMatch(/Saxon|Michael Sax\b|fuck|motherf|shit|ottoman/i);
    expect(lesson.lesson).toMatch(/Michael and Cari Sacks/);
    expect(lesson.lesson).toMatch(/spoken to Israel's priests|spoken to Israel’s priests/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});

