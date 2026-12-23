// L598 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll598-the-parents-for-the-children-breaking-the-plate-at-eighteen.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll598-the-parents-for-the-children-breaking-the-plate-at-eighteen',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 598,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['2 Corinthians 12:14', 'for the children ought not to lay up for the parents, but the parents for the children'],
    ['Proverbs 13:22', 'A good man leaveth an inheritance'],
    ['Genesis 2:24', 'Therefore shall a man leave his father and his mother, and shall cleave unto his wife'],
    ['Proverbs 22:6', 'Train up a child in the way he should go'],
    ['Exodus 20:12', 'Honour thy father and thy mother'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L598 — both sides weighed by the Word, honor both ways, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man/);
    }
  });
  it('the hosts are not named, both sides appear in every band, and the economic claims stay his', () => {
    expect(reader()).not.toMatch(/Xavier|Miller|Millionaire|\bCam\b/);
    for (const text of bands()) {
      expect(text).toMatch(/break(s|ing)? (his|the) (son's )?plate/i);
      expect(text).toMatch(/pillar/i);
    }
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});

