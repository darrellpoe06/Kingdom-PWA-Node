// L618 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll618-the-word-was-made-flesh-a-christmas-sermon-a-critic-and-not.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll618-the-word-was-made-flesh-a-christmas-sermon-a-critic-and-not',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 618,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 1:14', 'the Word was made flesh, and dwelt among us'],
    ['Galatians 4:4', 'made of a woman, made under the law'],
    ['Luke 1:35', 'that holy thing which shall be born of thee shall be called the Son of God'],
    ['Hebrews 4:15', 'tempted like as we are, yet without sin'],
    ['1 Corinthians 4:6', 'not to think of men above that which is written'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L618 — the claims tested, the Word made flesh, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the critic is tested too, election points to L577, and the misheard name is left out', () => {
    expect(reader()).not.toMatch(/Parsley|no Bibles|always dark/i);
    expect(lesson.lesson).toMatch(/THE CLAIMS TESTED/);
    expect(lesson.lesson).toMatch(/never uses those words/);
    expect(lesson.lesson).toMatch(/Whosoever Will/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});

