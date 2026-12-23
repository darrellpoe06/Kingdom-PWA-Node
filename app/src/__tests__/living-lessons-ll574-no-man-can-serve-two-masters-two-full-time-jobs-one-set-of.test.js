// L574 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll574-no-man-can-serve-two-masters-two-full-time-jobs-one-set-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll574-no-man-can-serve-two-masters-two-full-time-jobs-one-set-of',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 574,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 6:24', 'No man can serve two masters'],
    ['Colossians 3:23', 'whatsoever ye do, do it heartily, as to the Lord, and not unto men'],
    ['Luke 16:10', 'He that is faithful in that which is least is faithful also in much'],
    ['2 Corinthians 8:21', 'Providing for honest things, not only in the sight of the Lord, but also in the sight of men'],
    ['Ephesians 4:28', 'Let him that stole steal no more: but rather let him labour'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L574 — the pattern taught, the man not named, telling is not permission, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and teaches that telling is not permission', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/telling is not (the same as )?(asking|permission|getting a yes)|not the same as being allowed|disclosure is not authorization/i);
    }
  });
  it('the principal, his school and the reported sums are not carried, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/Ballou|Hath|Heth|Rock|\$\d|207,324|140,677|348,000|20,000|Anne Marie/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
