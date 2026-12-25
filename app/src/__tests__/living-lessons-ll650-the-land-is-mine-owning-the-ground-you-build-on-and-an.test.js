// L650 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll650-the-land-is-mine-owning-the-ground-you-build-on-and-an.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll650-the-land-is-mine-owning-the-ground-you-build-on-and-an',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 650,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Leviticus 25:23', 'for the land is mine'],
    ['Matthew 7:24', 'built his house upon a rock'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
    ['Proverbs 13:22', 'A good man leaveth an inheritance to his children’s children'],
    ['Proverbs 23:4', 'Labour not to be rich'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L650 — the land is His, the rock and the sand, the inheritance, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('China is only the place, the numbers and the film reading stay the speaker’s, and the land texts stay in their setting', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/China is only the place of the trip in this lesson, never a judgment on a people or nation/);
    expect(lesson.lesson).toMatch(/That Ray Kroc owned the land is the speaker’s reading of a film/);
    expect(lesson.lesson).toMatch(/That word was spoken to Israel about their land/);
    expect(lesson.lesson).toMatch(/That promise was to Judah about their own land/);
    expect(reader()).not.toMatch(/TikTok|Shopify|McDonald/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

