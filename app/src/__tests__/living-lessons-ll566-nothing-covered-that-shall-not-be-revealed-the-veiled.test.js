// L566 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll566-nothing-covered-that-shall-not-be-revealed-the-veiled.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll566-nothing-covered-that-shall-not-be-revealed-the-veiled',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 566,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Luke 12:2', 'nothing covered, that shall not be revealed'],
    ['Ephesians 5:11', 'have no fellowship with the unfruitful works of darkness'],
    ['Ephesians 5:13', 'all things that are reproved are made manifest by the light'],
    ['Isaiah 29:15', 'seek deep to hide their counsel from the LORD'],
    ['Acts 17:26', 'made of one blood all nations of men'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];

describe('L566 — the narrator’s claims held as his, and why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
    }
  });
  it('the 1973 attacks carry the narrator’s own caveat, the siblings are named, and UNCHECKED is dated', () => {
    expect(lesson.lesson).toMatch(/unclear whether either was tied to her activism/);
    for (const sib of ['L547', 'L550', 'L404']) expect(lesson.lesson).toContain(sib);
    expect(UNCHECKED).toMatch(/narrator/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
