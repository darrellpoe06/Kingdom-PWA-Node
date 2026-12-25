// L625 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll625-thy-seed-and-her-seed-the-sky-at-christmas-the-seed-war-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll625-thy-seed-and-her-seed-the-sky-at-christmas-the-seed-war-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 625,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 3:15', 'between thy seed and her seed; it shall bruise thy head, and thou shalt bruise his heel'],
    ['Revelation 12:5', 'her child was caught up unto God, and to his throne'],
    ['Psalms 19:1', 'The heavens declare the glory of God'],
    ['Deuteronomy 4:19', 'driven to worship them, and serve them'],
    ['Revelation 12:11', 'they overcame him by the blood of the Lamb, and by the word of their testimony'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L625 — the date the Word does not give, the seed war, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the date stays the speakers’, the earlier lesson is named, and the woman stays in the Word’s setting', () => {
    expect(lesson.lesson).toMatch(/The Word itself gives no date/);
    expect(lesson.lesson).toMatch(/They Overcame Him by the Blood of the Lamb/);
    expect(lesson.lesson).toMatch(/not any nation today/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
