// L575 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll575-put-not-your-trust-in-princes-the-empty-seat-at-the-g20-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll575-put-not-your-trust-in-princes-the-empty-seat-at-the-g20-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 575,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 146:3', 'Put not your trust in princes'],
    ['Daniel 2:21', 'he removeth kings, and setteth up kings'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Philippians 2:4', 'Look not every man on his own things, but every man also on the things of others'],
    ['Psalms 133:1', 'Behold, how good and how pleasant it is for brethren to dwell together in unity'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L575 — two columns kept, no verdict on a people or a case, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and keeps every report as reported', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/both sides/);
    }
  });
  it('no verdict on the court case, no promise handed to a nation, no reported numbers, and UNCHECKED is dated', () => {
    expect(lesson.lesson).toMatch(/gives no verdict on the court case/);
    expect(lesson.lesson).toMatch(/no promise the Word gave to Israel in its own setting is handed here to any nation today/);
    expect(reader()).not.toMatch(/\$\d|billion|230 million|1\.5 billion|Mrima|Ebola|Trump|Ramaphosa|Rubio|Ruto|Tinubu|Lamola|Boateng/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
