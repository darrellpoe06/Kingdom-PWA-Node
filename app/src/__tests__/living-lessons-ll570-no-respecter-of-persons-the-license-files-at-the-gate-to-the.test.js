// L570 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll570-no-respecter-of-persons-the-license-files-at-the-gate-to-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll570-no-respecter-of-persons-the-license-files-at-the-gate-to-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 570,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Acts 10:34', 'God is no respecter of persons'],
    ['Acts 10:35', 'in every nation he that feareth him, and worketh righteousness, is accepted with him'],
    ['Galatians 3:28', 'ye are all one in Christ Jesus'],
    ['James 2:9', 'if ye have respect to persons, ye commit sin'],
    ['1 Samuel 16:7', 'man looketh on the outward appearance, but the LORD looketh on the heart'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L570 — the narrator’s tags kept, a state’s labels never a verdict on a people, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and teaches birth not of blood', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/not of blood/);
    }
  });
  it('no person from the files is named, the siblings are named, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/Gonzales|Mendoza|Mejia|Tuesta|Castaneda|Suárez|Aterton/);
    for (const sib of ['L315', 'L377']) expect(lesson.lesson).toContain(sib);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
