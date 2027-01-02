// L698 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll698-ye-are-bought-with-a-price-be-not-ye-the-servants-of-men-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll698-ye-are-bought-with-a-price-be-not-ye-the-servants-of-men-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 698,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Corinthians 7:23', 'be not ye the servants of men'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
    ['Matthew 6:24', 'No man can serve two masters'],
    ['Galatians 5:1', 'Stand fast therefore in the liberty'],
    ['Ecclesiastes 5:18', 'enjoy the good of all his labour'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L698 — whom we serve, the borrower’s place, and work that is good', () => {
  it('every band reads the verse, names the borrower’s place, and calls work good', () => {
    for (const t of bands()) {
      expect(t).toContain('be not ye the servants of men');
      expect(t).toContain('the borrower is servant to the lender');
      expect(t).toContain('enjoy the good of all his labour');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('reads 1 Corinthians 7:23 in its setting, with use it rather', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior])
      expect(t).toContain('if thou mayest be made free, use it rather');
  });

  it('keeps the word slavery the speaker’s comparison and honors the history it borrows', () => {
    expect(lesson.lesson).toMatch(/speaker’s comparison/);
    expect(lesson.lesson).toMatch(/not borrowed lightly/);
    expect(lesson.lesson).toMatch(/not against work, school or owning a home/);
    expect(reader()).not.toMatch(/newsletter|The Axiom/i);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L339', 'L322', 'L676', 'L681', 'L695']) expect(lesson.lesson).toContain(id);
  });
});
