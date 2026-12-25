// L639 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll639-sentence-against-an-evil-work-seventeen-years-after-fort.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll639-sentence-against-an-evil-work-seventeen-years-after-fort',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 639,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ecclesiastes 8:11', 'Because sentence against an evil work is not executed speedily'],
    ['Deuteronomy 16:20', 'That which is altogether just shalt thou follow'],
    ['Proverbs 17:15', 'He that justifieth the wicked, and he that condemneth the just'],
    ['Habakkuk 2:3', 'though it tarry, wait for it; because it will surely come'],
    ['Proverbs 22:29', 'Seest thou a man diligent in his business? he shall stand before kings'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L639 — justice delayed weighed, the two accounts kept apart, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the broadcast stays the broadcast’s, the siblings are named, and the shooting stays two accounts', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/Of One Blood All Nations/);
    expect(lesson.lesson).toMatch(/He Beareth Not the Sword in Vain/);
    expect(lesson.lesson).toMatch(/two accounts/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

