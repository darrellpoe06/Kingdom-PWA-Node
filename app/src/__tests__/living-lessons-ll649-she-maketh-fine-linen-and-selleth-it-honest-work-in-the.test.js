// L649 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll649-she-maketh-fine-linen-and-selleth-it-honest-work-in-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll649-she-maketh-fine-linen-and-selleth-it-honest-work-in-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 649,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 31:24', 'She maketh fine linen, and selleth it'],
    ['Ecclesiastes 9:10', 'Whatsoever thy hand findeth to do'],
    ['Ecclesiastes 11:4', 'He that observeth the wind shall not sow'],
    ['Proverbs 16:31', 'The hoary head is a crown of glory'],
    ['Proverbs 14:5', 'A faithful witness will not lie'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L649 — honest work, the gray head and a paid word that is true, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('her numbers stay her account, her programs and every brand stay out, and the paid word is held to the truth', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/are her own report and are not taught as fact here/);
    expect(lesson.lesson).toMatch(/A PAID WORD MUST BE A TRUE WORD/);
    expect(lesson.lesson).toMatch(/without accusing her/);
    expect(lesson.lesson).toContain('L373');
    expect(reader()).not.toMatch(/TikTok|Amazon|Instagram|Canva|Billo|Fiverr/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

