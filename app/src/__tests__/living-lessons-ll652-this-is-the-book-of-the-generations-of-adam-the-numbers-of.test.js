// L652 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll652-this-is-the-book-of-the-generations-of-adam-the-numbers-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll652-this-is-the-book-of-the-generations-of-adam-the-numbers-of',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 652,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 5:18', 'Jared lived an hundred sixty and two years, and he begat Enoch'],
    ['Luke 3:36', 'Which was the son of Cainan, which was the son of Arphaxad'],
    ['Deuteronomy 4:2', 'Ye shall not add unto the word'],
    ['Romans 3:2', 'unto them were committed the oracles of God'],
    ['2 Peter 3:8', 'one day is with the Lord as a thousand years'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L652 — the numbers as the KJV reads them, the Word kept, where the Word stops, in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the KJV is quoted as it reads, the Greek numbers stay a translation’s, the theory stays theirs, and no calendar year is given', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toContain('Jared lived an hundred sixty and two years, and he begat Enoch');
    expect(lesson.lesson).toMatch(/a translation’s numbers, not quoted as Scripture/);
    expect(lesson.lesson).toMatch(/never a judgment on a people/);
    expect(lesson.lesson).toMatch(/The Word gives no calendar year for creation or the flood/);
    for (const n of ['L195', 'L200', 'L39']) expect(lesson.lesson).toContain(n);
    expect(lesson.lesson).toMatch(/No hostility is shown here toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
