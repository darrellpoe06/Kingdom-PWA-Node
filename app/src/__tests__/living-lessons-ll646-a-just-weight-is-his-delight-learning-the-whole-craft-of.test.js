// L646 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll646-a-just-weight-is-his-delight-learning-the-whole-craft-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll646-a-just-weight-is-his-delight-learning-the-whole-craft-of',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 646,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 11:1', 'a just weight is his delight'],
    ['James 2:1', 'with respect of persons'],
    ['Psalms 139:14', 'fearfully and wonderfully made'],
    ['Exodus 31:3', 'in wisdom, and in understanding, and in knowledge'],
    ['Proverbs 22:29', 'Seest thou a man diligent in his business?'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L646 — the just weight, every face He made, the skilled hand, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('what was sent is worked, his history stays his account, and no people is treated with hostility', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/WHAT WAS SENT/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/the filmmaker’s account, not taught as fact here/);
    expect(lesson.lesson).toMatch(/Bradford Young/);
    expect(lesson.lesson).toMatch(/No hostility is shown here toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
