// L571 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll571-the-land-is-mine-forty-acres-through-eight-documents-titles.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll571-the-land-is-mine-forty-acres-through-eight-documents-titles',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 571,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Leviticus 25:23', 'the land is mine; for ye are strangers and sojourners with me'],
    ['Proverbs 22:28', 'Remove not the ancient landmark, which thy fathers have set'],
    ['Micah 2:2', 'they covet fields, and take them by violence'],
    ['James 5:4', 'kept back by fraud, crieth'],
    ['Matthew 5:37', 'let your communication be, Yea, yea; Nay, nay'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L571 — the documented core stated plainly (DR-0100), no living person named, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and names the field order and the Bureau law', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
    }
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toMatch(/Special Field Orders No\. 15/);
      expect(text).toMatch(/Freedmen's Bureau law/);
    }
  });
  it('no person from the documents is named, the siblings are named, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/Pompey|Jackson|Frazier|Sherman|Habersham|Saxton|Howard/);
    for (const sib of ['L400', 'L547']) expect(lesson.lesson).toContain(sib);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
