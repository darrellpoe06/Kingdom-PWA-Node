// L583 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll583-one-witness-shall-not-rise-up-witchcraft-a-rumor-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll583-one-witness-shall-not-rise-up-witchcraft-a-rumor-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 583,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Deuteronomy 19:15', 'at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established'],
    ['Deuteronomy 18:12', 'For all that do these things are an abomination unto the LORD'],
    ['Exodus 20:16', 'Thou shalt not bear false witness against thy neighbour'],
    ['1 John 4:1', 'believe not every spirit, but try the spirits whether they are of God'],
    ['James 4:11', 'Speak not evil one of another, brethren'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L583 — witchcraft named as the Word names it, the rumor refused, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and keeps both truths', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toContain('For all that do these things are an abomination unto the LORD');
      expect(text).toContain('at the mouth of two witnesses');
    }
  });
  it('the singer is not named, the hosts are not named, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/Dolly|Parton|Azazel|Azrael|Jason|Derek|Knoxville/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
