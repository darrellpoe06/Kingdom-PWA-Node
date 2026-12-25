// L648 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll648-christ-hath-redeemed-us-from-the-curse-the-curse-claim-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll648-christ-hath-redeemed-us-from-the-curse-the-curse-claim-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 648,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Galatians 3:13', 'being made a curse for us'],
    ['Ezekiel 18:20', 'The son shall not bear the iniquity of the father'],
    ['Acts 10:34', 'God is no respecter of persons'],
    ['2 Peter 3:9', 'not willing that any should perish'],
    ['Romans 12:19', 'Vengeance is mine; I will repay'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L648 — the curse carried, no child bears the father’s guilt, never too late, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('Deuteronomy 28 stays in its setting, the claims stay the speakers’, the siblings are named and no people is treated with hostility', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/DEUTERONOMY 28 IN ITS SETTING/);
    expect(lesson.lesson).toMatch(/That warning was spoken to that people/);
    expect(lesson.lesson).toMatch(/No promise to the Israel of the Word is handed here to any nation today/);
    expect(lesson.lesson).toMatch(/never a judgment on a people/);
    for (const n of ['L390', 'L456', 'L487', 'L397', 'L647']) expect(lesson.lesson).toContain(n);
    expect(lesson.lesson).toMatch(/No hostility is shown here toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

