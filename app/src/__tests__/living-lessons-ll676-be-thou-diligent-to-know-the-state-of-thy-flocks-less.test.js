// L676 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll676-be-thou-diligent-to-know-the-state-of-thy-flocks-less.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll676-be-thou-diligent-to-know-the-state-of-thy-flocks-less',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 676,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks'],
    ['Proverbs 14:15', 'the prudent man looketh well to his going'],
    ['Proverbs 27:12', 'A prudent man foreseeth the evil'],
    ['Proverbs 20:23', 'Divers weights are an abomination'],
    ['Ecclesiastes 11:2', 'Give a portion to seven, and also to eight'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L676 — know your flock, the prudent, the honest scale, the portion to seven, weighed in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the agencies stay the speaker’s report, no year is supplied, the insider-trading claim is never fact, and the math is plain', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/are the speaker’s report, not read back here, and no year is given for the meeting/);
    expect(lesson.lesson).toMatch(/that is the speaker’s claim, not stated here as law/);
    expect(lesson.lesson).toMatch(/100 dollars today grows to 105 dollars in a year/);
    expect(lesson.lesson).not.toMatch(/late-April meeting of 20\d\d|April 20\d\d/);
    for (const n of ['L646', 'L628']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-27/);
  });
});
