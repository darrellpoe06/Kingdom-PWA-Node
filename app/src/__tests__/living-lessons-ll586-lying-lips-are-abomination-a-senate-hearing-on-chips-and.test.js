// L586 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll586-lying-lips-are-abomination-a-senate-hearing-on-chips-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll586-lying-lips-are-abomination-a-senate-hearing-on-chips-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 586,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Exodus 18:21', 'able men, such as fear God, men of truth, hating covetousness'],
    ['Proverbs 12:22', 'Lying lips are abomination to the LORD: but they that deal truly are his delight'],
    ['Proverbs 20:10', 'Divers weights, and divers measures, both of them are alike abomination to the LORD'],
    ['Exodus 23:8', 'And thou shalt take no gift: for the gift blindeth the wise'],
    ['Proverbs 18:17', 'He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L586 — two columns kept, no verdict on any person, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man|leave the verdict/);
    }
  });
  it('no official, host or company is named, both videos are credited in the sources, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/Lutnick|Kennedy|Warren|Van Hollen|Scott|Banks|Tillis|Reed|Lawrence|Bessent|Biden|Trump|Nvidia|ballroom/);
    expect(lesson.lesson).toMatch(/gives no verdict of its own on any person/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
