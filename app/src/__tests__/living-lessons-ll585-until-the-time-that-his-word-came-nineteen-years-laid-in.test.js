// L585 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll585-until-the-time-that-his-word-came-nineteen-years-laid-in.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll585-until-the-time-that-his-word-came-nineteen-years-laid-in',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 585,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 105:19', 'Until the time that his word came'],
    ['Exodus 23:7', 'the innocent and righteous slay thou not'],
    ['Proverbs 17:15', 'even they both are abomination to the LORD'],
    ['Isaiah 61:1', 'to proclaim liberty to the captives, and the opening of the prison to them that are bound'],
    ['Zechariah 8:16', 'Speak ye every man the truth to his neighbour'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L585 — the innocent guarded by His law, Joseph in the prison, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and walks with Joseph', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toContain('Joseph');
    }
  });
  it('only the freed man is named, the case stays as spoken in court, and UNCHECKED is dated', () => {
    expect(lesson.lesson).toMatch(/as spoken in court/);
    expect(reader()).not.toMatch(/Tennessee Innocence|coram nobis|January 22/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
