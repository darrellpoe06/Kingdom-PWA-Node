// L558 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll558-be-thou-diligent-to-know-the-state-of-thy-flocks-what-lasts.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll558-be-thou-diligent-to-know-the-state-of-thy-flocks-what-lasts',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 558,
  added: '2026-12-22',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks'],
    ['Proverbs 13:20', 'He that walketh with wise men shall be wise'],
    ['Luke 14:28', 'sitteth not down first, and counteth the cost'],
    ['Ecclesiastes 11:2', 'Give a portion to seven, and also to eight'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L558 — his story stays his, and every band answers why He allows loss', () => {
  it('every band carries WHY HE ALLOWS IT (the child asks why), and UNCHECKED is dated', () => {
    for (const [k, t] of Object.entries(lesson.levels)) expect(t, k).toMatch(k === 'child' ? /WHY DOES YAHWEH LET/ : /WHY HE ALLOWS IT/);
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
  it('L555 is named and not re-taught', () => {
    expect(lesson.lesson).toMatch(/L555 taught diligence in business; this lesson does not repeat it/);
  });
});
