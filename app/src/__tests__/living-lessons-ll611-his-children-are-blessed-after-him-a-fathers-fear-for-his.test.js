// L611 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll611-his-children-are-blessed-after-him-a-fathers-fear-for-his.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll611-his-children-are-blessed-after-him-a-fathers-fear-for-his',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 611,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 20:7', 'The just man walketh in his integrity: his children are blessed after him'],
    ['Titus 2:7', 'In all things shewing thyself a pattern of good works'],
    ['Ephesians 6:4', 'bring them up in the nurture and admonition of the Lord'],
    ['Ezekiel 36:26', 'A new heart also will I give you'],
    ['Genesis 2:24', 'shall cleave unto his wife: and they shall be one flesh'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L611 — the true point built on, fruit judged without condemning, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and judges fruit without condemning', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
    }
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toMatch(/Matthew 7:20/);
      expect(text).toMatch(/John 3:17/);
    }
  });
  it('the third party’s health and the profanity are left out, and the diagnoses stay each man’s own', () => {
    expect(reader()).not.toMatch(/lupus|foot|narcissis|fuck|hell no/i);
    expect(lesson.lesson).toMatch(/WHERE THE WORD CORRECTS THEM/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});

