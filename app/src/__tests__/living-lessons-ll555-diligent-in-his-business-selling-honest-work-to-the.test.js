// L555 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll555-diligent-in-his-business-selling-honest-work-to-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll555-diligent-in-his-business-selling-honest-work-to-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 555,
  added: '2026-12-22',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 22:29', 'stand before kings'],
    ['Colossians 3:23', 'whatsoever ye do, do it heartily'],
    ['1 Timothy 5:18', 'The labourer is worthy of his reward'],
    ['Proverbs 11:1', 'a just weight is his delight'],
    ['Matthew 22:21', 'Render therefore unto Caesar the things which are Caesar’s'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L555 — his numbers are weighed, not repeated', () => {
  it('every band and the lesson name the two figures that disagree (16 and 62)', () => {
    for (const text of [lesson.lesson, ...Object.values(lesson.levels)]) {
      expect(text).toMatch(/\b16\b/);
      expect(text).toMatch(/\b62\b/);
    }
  });
  it('the reader meets his account as his own, and UNCHECKED carries a re-review date', () => {
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
    expect(lesson.inApp).toMatch(/his own and unchecked/);
  });
});
