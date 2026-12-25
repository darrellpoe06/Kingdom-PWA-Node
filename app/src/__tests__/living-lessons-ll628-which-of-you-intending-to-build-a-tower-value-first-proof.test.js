// L628 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll628-which-of-you-intending-to-build-a-tower-value-first-proof.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll628-which-of-you-intending-to-build-a-tower-value-first-proof',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 628,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Luke 14:28', 'For which of you, intending to build a tower, sitteth not down first, and counteth the cost'],
    ['Philippians 2:4', 'Look not every man on his own things, but every man also on the things of others.'],
    ['Proverbs 24:27', 'Prepare thy work without, and make it fit for thyself in the field; and afterwards build thine house.'],
    ['Proverbs 20:23', 'Divers weights are an abomination unto the LORD; and a false balance is not good.'],
    ['2 Corinthians 4:2', 'by manifestation of the truth commending ourselves to every man’s conscience'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L628 — the framework tested, the scam named, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the no-hard-work title stays the channel’s and the family example is worked', () => {
    expect(lesson.lesson).toMatch(/nothing in his teaching argues that/);
    expect(lesson.lesson).toMatch(/pre-sells 40 candles/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
