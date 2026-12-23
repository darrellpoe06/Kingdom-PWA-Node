// L567 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll567-blessed-be-egypt-my-people-and-assyria-the-work-of-my-hands.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll567-blessed-be-egypt-my-people-and-assyria-the-work-of-my-hands',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 567,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 19:25', 'Blessed be Egypt my people, and Assyria the work of my hands'],
    ['Jonah 4:11', 'should not I spare Nineveh, that great city'],
    ['Matthew 12:41', 'they repented at the preaching of Jonas'],
    ['Isaiah 10:5', 'O Assyrian, the rod of mine anger'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];

describe('L567 — every passage in its setting (DR-2084), no people judged, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
    }
  });
  it('no promise is handed to a nation today, the guest’s warning against generalizing is kept, and UNCHECKED is dated', () => {
    expect(lesson.lesson).toMatch(/hands no promise to the Israel of the Word to a nation today/);
    expect(lesson.lesson).toMatch(/guest himself warns against speaking of all Muslims as one/);
    for (const sib of ['L379', 'L438', 'L457']) expect(lesson.lesson).toContain(sib);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
