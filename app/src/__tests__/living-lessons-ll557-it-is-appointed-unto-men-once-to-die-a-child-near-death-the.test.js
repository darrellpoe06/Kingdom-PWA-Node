// L557 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll557-it-is-appointed-unto-men-once-to-die-a-child-near-death-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll557-it-is-appointed-unto-men-once-to-die-a-child-near-death-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 557,
  added: '2026-12-22',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Hebrews 9:27', 'it is appointed unto men once to die'],
    ['2 Corinthians 5:8', 'present with the Lord'],
    ['1 John 4:1', 'believe not every spirit'],
    ['1 John 4:10', 'he loved us, and sent his Son'],
    ['Psalms 23:4', 'I will fear no evil: for thou art with me'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L557 — her account honored as hers, and the Word left to speak where it speaks', () => {
  it('the woman is never named in the lesson (a private person)', () => {
    expect(JSON.stringify(lesson)).not.toMatch(/Ashley|Marks/);
  });
  it('every band carries WHY HE ALLOWS IT (the child asks why), and UNCHECKED is dated', () => {
    for (const [k, t] of Object.entries(lesson.levels)) expect(t, k).toMatch(k === 'child' ? /WHY DOES YAHWEH LET/ : /WHY HE ALLOWS IT/);
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
});
