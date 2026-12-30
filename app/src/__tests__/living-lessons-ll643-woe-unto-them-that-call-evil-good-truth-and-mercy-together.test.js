// L643 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll643-woe-unto-them-that-call-evil-good-truth-and-mercy-together.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll643-woe-unto-them-that-call-evil-good-truth-and-mercy-together',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 643,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 5:20', 'call evil good, and good evil'],
    ['Psalms 85:10', 'Mercy and truth are met together'],
    ['Ephesians 4:15', 'speaking the truth in love'],
    ['Matthew 18:15', 'tell him his fault between thee and him alone'],
    ['1 John 1:7', 'if we walk in the light'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L643 — Isaiah 5 in its setting, truth and mercy together, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('Isaiah is read in its own setting first, the references are verified, and no family is named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/WHAT WAS SENT/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/Isaiah 5:20, 5:23 and 5:24/);
    expect(lesson.lesson.indexOf('THE VINEYARD FIRST')).toBeLessThan(lesson.lesson.indexOf('WHAT IS TRUE IN IT FOR A FAMILY'));
    expect(lesson.lesson).toMatch(/No family is named here/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
