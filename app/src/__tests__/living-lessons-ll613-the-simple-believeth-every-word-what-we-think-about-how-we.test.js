// L613 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll613-the-simple-believeth-every-word-what-we-think-about-how-we.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll613-the-simple-believeth-every-word-what-we-think-about-how-we',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 613,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 14:15', 'The simple believeth every word: but the prudent man looketh well to his going'],
    ['1 John 4:1', 'believe not every spirit, but try the spirits whether they are of God'],
    ['Proverbs 18:17', 'He that is first in his own cause seemeth just'],
    ['Exodus 23:1', 'Thou shalt not raise a false report'],
    ['Philippians 4:8', 'whatsoever things are true'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L613 — her two concepts and four questions built on, the report tested, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and carries the four questions', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Ww]ho (benefits|wants me to believe this)/);
      expect(text).toMatch(/Dr\. (Christine )?McWhorter/);
    }
  });
  it('the rumors are not repeated, the report is read back, and the misspelled name is not used', () => {
    expect(reader()).not.toMatch(/slept her way|Christina|manipulated men/);
    expect(lesson.lesson).toMatch(/THE REPORT TESTED/);
    expect(lesson.lesson).toMatch(/Semafor/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});

