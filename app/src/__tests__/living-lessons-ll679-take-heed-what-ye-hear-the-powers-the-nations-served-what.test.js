// L679 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll679-take-heed-what-ye-hear-the-powers-the-nations-served-what.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll679-take-heed-what-ye-hear-the-powers-the-nations-served-what',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 679,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Mark 4:24', 'Take heed what ye hear'],
    ['1 Corinthians 8:6', 'But to us there is but one God, the Father'],
    ['Deuteronomy 29:29', 'The secret things belong unto the LORD our God'],
    ['Psalms 101:3', 'I will set no wicked thing before mine eyes'],
    ['Philippians 2:10', 'That at the name of Jesus every knee should bow'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L679 — the powers the nations served, what the Word leaves unsaid, guarding a child, the name above every name', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the references are corrected, the gap is left a gap, the speculations stay theirs, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toContain('them that worship the host of heaven upon the housetops');
    expect(lesson.lesson).toMatch(/It does not set out where devils came from, and this lesson does not settle it either way/);
    expect(lesson.lesson).toMatch(/the Word is silent on that symbol/);
    expect(lesson.lesson).not.toMatch(/Star of David/);
    expect(reader()).not.toMatch(/\bFred Price[^.]{0,30}\b(he|him|his)\b/);
    for (const n of ['L493', 'L492', 'L509', 'L495', 'L641']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-27/);
  });
});
