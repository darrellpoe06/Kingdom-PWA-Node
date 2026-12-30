// L612 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll612-of-one-blood-all-nations-a-man-killed-on-a-subway-platform-a.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll612-of-one-blood-all-nations-a-man-killed-on-a-subway-platform-a',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 612,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Ezekiel 18:20', 'The soul that sinneth, it shall die'],
    ['Deuteronomy 24:16', 'every man shall be put to death for his own sin'],
    ['Acts 10:34', 'no respecter of persons'],
    ['Proverbs 22:22', 'Rob not the poor, because he is poor'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L612 — the man mourned by name, no people blamed, the numbers tested, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/Jacky Liang|Mr\. Liang/);
    }
  });
  it('the minors are not named, the Katrina claim is corrected, and the cut-off quotation is not used', () => {
    expect(reader()).not.toMatch(/Gaddist|Naizaya|Muhammad Ali|shit/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(
      /Venezuela’s million barrels of fuel was taken up and sold, not refused|Venezuela's million barrels of fuel was taken up and sold, not refused/
    );
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});
