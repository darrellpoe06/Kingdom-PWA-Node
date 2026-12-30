// L609 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll609-buy-wine-and-milk-without-money-the-economic-comparisons-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll609-buy-wine-and-milk-without-money-the-economic-comparisons-of',
  lesson,
  ORDER,
  ADDED,
  order: 609,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  minQuoted: 90,
  spine: [
    ['Matthew 25:27', 'Thou oughtest therefore to have put my money to the exchangers'],
    ['Isaiah 55:2', 'Wherefore do ye spend money for that which is not bread?'],
    ['Haggai 1:5', 'Consider your ways.'],
    ['Luke 14:28', 'sitteth not down first, and counteth the cost'],
    ['Luke 21:3', 'hath cast in more than they all'],
    ['Luke 16:10', 'He that is faithful in that which is least is faithful also in much'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L609: the arithmetic in the lesson is right', () => {
  it('the talents, the debts, the growth and the leak add up', () => {
    expect(6000 / 300).toBe(20);
    expect((10000 * 6000) / 100).toBe(600000);
    expect(1.072 ** 10).toBeCloseTo(2, 1);
    expect(1000 * 2 ** 4).toBe(16000);
    expect(Math.round(100 / 1.03 ** 20)).toBe(55);
    expect([8 * 365, 3 * 180, 2 * 365]).toEqual([2920, 540, 730]);
    for (const n of ['twenty years', '600,000 to one', '55 dollars', '2,920']) expect(lesson.lesson).toContain(n);
  });
  it('the limits stand beside the parable: the widow, the poor brother, and no promise of return', () => {
    expect(lesson.lesson).toMatch(/does not teach that the rich are faithful and the poor are lazy/);
    expect(lesson.lesson).toContain('No return is promised');
    for (const text of Object.values(lesson.levels)) expect(text).toMatch(/widow/i);
  });
});
