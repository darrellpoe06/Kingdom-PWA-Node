// L642 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll642-he-that-hath-seen-me-hath-seen-the-father-one-gospel-from.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll642-he-that-hath-seen-me-hath-seen-the-father-one-gospel-from',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 642,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 14:9', 'he that hath seen me hath seen the Father'],
    ['Malachi 3:6', 'I change not'],
    ['John 8:58', 'Before Abraham was, I am'],
    ['John 14:15', 'If ye love me, keep my commandments'],
    ['Colossians 1:17', 'by him all things consist'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L642 — the Father Jesus shows, one gospel, one power, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('what was sent is worked, the siblings are named, and the speakers’ history stays theirs', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/WHAT WAS SENT/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/L640 \(A Chosen Vessel unto Me\)/);
    expect(lesson.lesson).toMatch(/L638 \(Other Foundation Can No Man Lay\)/);
    expect(lesson.lesson).toMatch(/a tradition, not Scripture/);
    expect(lesson.lesson).toMatch(/they judge no people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
