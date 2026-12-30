// L572 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll572-the-servant-which-is-escaped-the-cry-for-freedom-and-the-law.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll572-the-servant-which-is-escaped-the-cry-for-freedom-and-the-law',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 572,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Exodus 3:7', 'I have surely seen the affliction of my people'],
    ['Exodus 21:16', 'he that stealeth a man, and selleth him'],
    ['Deuteronomy 23:15', 'Thou shalt not deliver unto his master the servant which is escaped from his master unto thee'],
    ['Romans 12:19', 'Vengeance is mine; I will repay, saith the Lord'],
    ['Galatians 5:1', 'Stand fast therefore in the liberty wherewith Christ hath made us free'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L572 — the killing on every side weighed, the narrator’s caution kept, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and keeps vengeance for Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toContain('Vengeance is mine; I will repay, saith the Lord');
    }
  });
  it('the court-record caution is kept, no person is named, the siblings are named, and UNCHECKED is dated', () => {
    expect(lesson.lesson).toMatch(/records of slave plots were made by courts trying to prove them/);
    expect(reader()).not.toMatch(/Jemmy|Cato|Dunmore|Menéndez|Oglethorpe|Louverture|Laurens|Jefferson/);
    for (const sib of ['L467', 'L506', 'L547']) expect(lesson.lesson).toContain(sib);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
