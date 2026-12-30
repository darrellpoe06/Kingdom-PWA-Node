// L584 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll584-unto-them-were-committed-the-oracles-who-chose-the-sixty-six.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll584-unto-them-were-committed-the-oracles-who-chose-the-sixty-six',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 584,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 3:2', 'unto them were committed the oracles of God'],
    ['Luke 24:44', 'in the law of Moses, and in the prophets, and in the psalms'],
    ['2 Timothy 3:16', 'All scripture is given by inspiration of God'],
    ['2 Peter 1:21', 'holy men of God spake as they were moved by the Holy Ghost'],
    ['Deuteronomy 4:2', 'Ye shall not add unto the word which I command you'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L584 — the Word witnesses to itself, the four accounts fit, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and stands on the Word that stays', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/shall stand for ever/);
    }
  });
  it('the siblings are named, no verdict on a church is carried, and UNCHECKED is dated', () => {
    for (const sib of ['L487', 'L491', 'L492']) expect(lesson.lesson).toContain(sib);
    expect(reader()).not.toMatch(/an act of rebellion|Makabe|Shurak/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
