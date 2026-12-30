// L580 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll580-why-do-the-heathen-rage-the-house-of-herod-esau-and-jacob.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll580-why-do-the-heathen-rage-the-house-of-herod-esau-and-jacob',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 580,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Acts 4:27', 'both Herod, and Pontius Pilate, with the Gentiles, and the people of Israel, were gathered together'],
    ['Matthew 2:16', 'Herod, when he saw that he was mocked of the wise men, was exceeding wroth'],
    ['Genesis 25:23', 'Two nations are in thy womb'],
    ['Acts 12:24', 'But the word of God grew and multiplied'],
    ['Deuteronomy 23:7', 'Thou shalt not abhor an Edomite; for he is thy brother'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L580 — the Herods by the Word, no judgment on any living people, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and abhors no people', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toContain('Thou shalt not abhor an Edomite; for he is thy brother');
    }
  });
  it('the Edom verdicts kept to their setting, the readings labelled, the miscited chapter corrected, and UNCHECKED dated', () => {
    expect(lesson.lesson).toMatch(/They are not a judgment on any people alive now/);
    expect(lesson.lesson).toMatch(/Both are his readings, and they are labelled as his/);
    expect(lesson.lesson).toMatch(/The captions gave this as Matthew 21:16; the verses are in Matthew 2/);
    expect(reader()).not.toMatch(/no one alive today|3 BC|1 BC|125 BC|8,000|3,000/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
