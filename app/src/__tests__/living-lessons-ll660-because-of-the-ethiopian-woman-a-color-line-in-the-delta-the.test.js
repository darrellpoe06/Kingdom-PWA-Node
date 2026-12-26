// L660 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll660-because-of-the-ethiopian-woman-a-color-line-in-the-delta-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll660-because-of-the-ethiopian-woman-a-color-line-in-the-delta-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 660,
  added: '2026-12-26',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Numbers 12:1', 'because of the Ethiopian woman whom he had married'],
    ['James 2:9', 'if ye have respect to persons, ye commit sin'],
    ['Proverbs 29:25', 'The fear of man bringeth a snare'],
    ['Leviticus 19:34', 'shall be unto you as one born among you'],
    ['1 John 4:20', 'he that loveth not his brother whom he hath seen'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L660 — Numbers 12, respect of persons, the fear that keeps us silent, the one line for marriage, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('no voice is named, the slur is never written, the slander is taught as what was said, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/\bn[i1]gg/i);
    expect(lesson.lesson).toMatch(/a slur this lesson will not repeat/);
    expect(lesson.lesson).toMatch(/taught here as what was said and never as true/);
    expect(lesson.lesson).toMatch(/the reason was faith, not blood/);
    for (const n of ['L612', 'L503']) expect(lesson.lesson).toContain(n);
    expect(lesson.lesson).toMatch(/No hostility is shown here toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-26/);
  });
});
