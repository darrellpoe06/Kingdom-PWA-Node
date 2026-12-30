// L684 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll684-he-shall-stand-before-kings-raye-montague-the-ship-she-drew.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll684-he-shall-stand-before-kings-raye-montague-the-ship-she-drew',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 684,
  added: '2026-12-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 22:29', 'he shall stand before kings'],
    ['Exodus 31:3', 'in wisdom, and in understanding, and in knowledge, and in all manner of workmanship'],
    ['Romans 13:7', 'honour to whom honour'],
    ['James 5:4', 'kept back by fraud'],
    ['Colossians 3:23', 'do it heartily, as to the Lord, and not unto men'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L684 — the gift He gives, the diligent hand, honor and wages due, and a wrong answered without bitterness', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\./);
    }
  });
  it('the name and ship follow the record, the stories stay the poster’s, the curses are named and never repeated, and no pronoun is given the poster', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/critical race theory|racist/i);
    expect(lesson.lesson).toMatch(/Oliver Hazard Perry-class frigate/);
    expect(lesson.lesson).toMatch(/about 18 hours and 26 minutes/);
    expect(lesson.lesson).toMatch(/Her title, her pay, the coffee story and the nineteen years are the poster’s report/);
    expect(lesson.lesson).toMatch(/this lesson does not repeat them/);
    expect(reader()).not.toMatch(/\b[Tt]he poster[^.]{0,40}\b(he|him|his)\b/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-30/);
  });
});
