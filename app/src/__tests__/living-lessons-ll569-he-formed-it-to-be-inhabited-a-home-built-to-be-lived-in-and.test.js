// L569 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll569-he-formed-it-to-be-inhabited-a-home-built-to-be-lived-in-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll569-he-formed-it-to-be-inhabited-a-home-built-to-be-lived-in-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 569,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 45:18', 'formed it to be inhabited'],
    ['Genesis 1:1', 'In the beginning God created the heaven and the earth'],
    ['Psalms 19:1', 'The heavens declare the glory of God'],
    ['Colossians 1:17', 'by him all things consist'],
    ['Romans 1:20', 'the invisible things of him from the creation of the world are clearly seen'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L569 — the guest’s figures held as his (DR-0100), the Builder named, weighed without contempt', () => {
  it('every band is weighed by the Word and names the Son as the Builder', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toContain('by him all things consist');
    }
  });
  it('no figure of the guest’s is taught as fact, the siblings are named, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/30.digit|150 million|23 and a half|one 80th|5,000 exoplanets/);
    for (const sib of ['L41', 'L546']) expect(lesson.lesson).toContain(sib);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
