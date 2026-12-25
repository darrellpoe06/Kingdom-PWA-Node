// L638 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll638-other-foundation-can-no-man-lay-james-peter-a-contested.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll638-other-foundation-can-no-man-lay-james-peter-a-contested',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 638,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Corinthians 3:11', 'For other foundation can no man lay than that is laid, which is Jesus Christ.'],
    ['Ephesians 2:20', 'Jesus Christ himself being the chief corner stone'],
    ['Galatians 2:9', 'James, Cephas, and John, who seemed to be pillars'],
    ['Mark 7:8', 'laying aside the commandment of God, ye hold the tradition of men'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L638 — the Word’s record kept apart from the history claimed, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the history is tiered, no people is judged, and the cup is answered by His own words', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/The Word never records Peter at Rome/);
    expect(lesson.lesson).toMatch(/Those are Jesus’ own words/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

