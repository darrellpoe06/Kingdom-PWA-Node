// L590 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll590-after-their-families-a-reported-plan-for-the-2030-census-a.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll590-after-their-families-a-reported-plan-for-the-2030-census-a',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 590,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Numbers 1:2', 'Take ye the sum of all the congregation of the children of Israel, after their families'],
    ['Proverbs 11:1', 'A false balance is abomination to the LORD: but a just weight is his delight'],
    ['Isaiah 10:1', 'Woe unto them that decree unrighteous decrees'],
    ['Isaiah 10:2', 'To turn aside the needy from judgment'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L590 — the report kept as reported, motive weighed not adopted, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man/);
    }
  });
  it('the poster and publication are not named, the report is the speaker’s, and the count misused is taught honestly', () => {
    expect(reader()).not.toMatch(/Rollins|Nolan|white restoration|racial restoration/i);
    expect(lesson.lesson).toMatch(/that report is his account, not read back here/);
    expect(lesson.lesson).toMatch(/2 Samuel 24:10/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
