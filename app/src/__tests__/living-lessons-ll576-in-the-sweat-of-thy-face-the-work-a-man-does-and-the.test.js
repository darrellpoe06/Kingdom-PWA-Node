// L576 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll576-in-the-sweat-of-thy-face-the-work-a-man-does-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll576-in-the-sweat-of-thy-face-the-work-a-man-does-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 576,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 3:19', 'In the sweat of thy face shalt thou eat bread'],
    ['Genesis 22:14', 'And Abraham called the name of that place Jehovahjireh'],
    ['Deuteronomy 8:18', 'it is he that giveth thee power to get wealth'],
    ['1 Timothy 5:8', 'But if any provide not for his own, and specially for those of his own house'],
    ['1 Peter 5:7', 'Casting all your care upon him; for he careth for you'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L576 — Genesis 3 and 1 Timothy 5 read whole, the Source named, why He allows it in every band', () => {
  it('every band reads the curse as written, sets 1 Timothy 5 in its setting, is weighed by the Word, and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Ww]idow|grandmas who lost their husbands/);
      expect(text).toContain('to dress it and to keep it');
    }
  });
  it('the health claim and the commenter are not carried', () => {
    expect(reader()).not.toMatch(/die sooner|y'all/);
    expect(UNCHECKED).toBeUndefined();
  });
});
