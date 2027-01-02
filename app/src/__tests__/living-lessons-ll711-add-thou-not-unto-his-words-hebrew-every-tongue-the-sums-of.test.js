// L711 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll711-add-thou-not-unto-his-words-hebrew-every-tongue-the-sums-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll711-add-thou-not-unto-his-words-hebrew-every-tongue-the-sums-of',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 711,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 30:6', 'Add thou not unto his words'],
    ['Genesis 11:9', 'the LORD did there confound the language of all the earth'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
    ['Psalms 19:1', 'The heavens declare the glory of God'],
    ['Proverbs 30:5', 'Every word of God is pure'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L711 — every tongue real, the sums of digits weighed, and His words kept pure', () => {
  it('every band carries Pentecost, proving all things, the weighing and why He allows it', () => {
    for (const t of bands()) {
      expect(t).toContain('every man heard them speak in his own language');
      expect(t).toContain('Prove all things; hold fast that which is good');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('keeps the cymatics claim the speaker’s and states the checked facts plainly', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      expect(t).toMatch(/cymatics claim stays the speaker’s/);
      expect(t).toMatch(/form of the Aramaic alphabet/);
      expect(t).toMatch(/about 470/);
      expect(t).toMatch(/numerology/);
    }
    expect(reader()).not.toMatch(/standard deviation|Follow for more/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L652', 'L699']) expect(lesson.lesson).toContain(id);
  });
});
