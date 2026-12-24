// L607 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll607-the-truth-is-worth-the-hurt-bread-in-the-hard-place-and-a.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll607-the-truth-is-worth-the-hurt-bread-in-the-hard-place-and-a',
  lesson,
  ORDER,
  ADDED,
  order: 607,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Hebrews 12:11', 'afterward it yieldeth the peaceable fruit of righteousness'],
    ['Numbers 14:9', 'they are bread for us'],
    ['Psalms 37:4', 'he shall give thee the desires of thine heart'],
    ['2 Corinthians 5:7', 'we walk by faith, not by sight'],
    ['Matthew 11:29', 'I am meek and lowly in heart'],
  ],
});

describe('L607 — the hurt is worth it, and no one is told to stay where they are harmed', () => {
  const bands = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every band says to get safe and tell someone', () => {
    for (const text of bands) {
      expect(text).toMatch(/safe/i);
      expect(text).toMatch(/tell(ing)? (someone|a grown-up|an adult|a trusted adult)/i);
    }
  });
  it('every band says evil is not from Him, and the new heart is His gift', () => {
    for (const text of bands) {
      expect(text).toMatch(/evil (in a hard season )?does not come from (Him|Yahweh)|Yahweh is always good|never originates with Him/);
      expect(text).toContain('A new heart also will I give you');
    }
  });
});
