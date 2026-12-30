// L674 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll674-the-bride-and-the-king-married-to-him-first-and-a-marriage.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll674-the-bride-and-the-king-married-to-him-first-and-a-marriage',
  lesson,
  ORDER,
  ADDED,
  order: 674,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 28:20', 'I am with you alway'],
    ['Isaiah 62:5', 'so shall thy God rejoice over thee.'],
    ['Ephesians 5:25', 'Christ also loved the church, and gave himself for it'],
    ['Matthew 22:37', 'Thou shalt love the Lord thy God with all thy heart'],
    ['Deuteronomy 24:5', 'he shall be free at home one year, and shall cheer up his wife'],
    ['Ecclesiastes 4:12', 'a threefold cord is not quickly broken.'],
    ['John 15:5', 'without me ye can do nothing.'],
    ['Revelation 19:7', 'Let us be glad and rejoice, and give honour to him'],
  ],
});

describe('LL674: the care in it', () => {
  const all = { adult: lesson.lesson, ...lesson.levels };
  it('the newlywed year is time off from war and business, never from Yahweh, at every age', () => {
    for (const [who, t] of Object.entries(all)) {
      expect(t, who).toMatch(
        /not let off from Yahweh|Did they stop loving Yahweh that year\? No!|did not get a year off from Yahweh|excuses the man from war and business only|never excused the couple from Yahweh/
      );
    }
  });
  it('nobody is told to stay where they are hurt, at any age', () => {
    for (const [who, t] of Object.entries(all))
      expect(t, who).toMatch(/get to safety|tell a grown-up you trust|Tell an adult you trust|tell a trusted adult|required to remain in danger/);
  });
});
