// L568 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll568-feed-the-flock-not-by-force-how-the-word-measures-a-shepherd.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll568-feed-the-flock-not-by-force-how-the-word-measures-a-shepherd',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 568,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Peter 5:2', 'Feed the flock of God which is among you'],
    ['Ezekiel 34:4', 'with force and with cruelty'],
    ['1 Timothy 3:3', 'Not given to wine, no striker'],
    ['Matthew 18:6', 'whoso shall offend one of these little ones'],
    ['Romans 13:4', 'he is the minister of God to thee for good'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L568 — no verdict on named people, a crime sent to the law, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and sends a crime to the law', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/police|the law/);
    }
  });
  it('no reader-facing field names the people the speaker accuses, and UNCHECKED holds them as unverified and dated', () => {
    expect(reader()).not.toMatch(/Wilson|Hegseth|CREC/);
    expect(UNCHECKED).toMatch(/unverified/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
    for (const sib of ['L550', 'L373']) expect(lesson.lesson).toContain(sib);
  });
});
