// L578 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll578-thou-shalt-have-no-other-gods-before-me-the-classroom-of-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll578-thou-shalt-have-no-other-gods-before-me-the-classroom-of-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 578,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Exodus 20:3', 'Thou shalt have no other gods before me'],
    ['Proverbs 12:1', 'Whoso loveth instruction loveth knowledge'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['1 Timothy 3:3', 'not greedy of filthy lucre'],
    ['John 19:36', 'A bone of him shall not be broken'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L578 — the harsh verdicts not carried, oaths weighed by the Word, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and keeps judgment of hearts with Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/judg\w* (a person's heart|hearts|another)|pronouncing on hearts|who goes to hell/);
    }
  });
  it('no organization named, no group verdict carried, the misreferenced verses found by their words, and UNCHECKED is dated', () => {
    expect(reader()).not.toMatch(/Alpha Phi|Omega Psi|Kappa|Sphinx|Horus|liberation theology|burn in hell|hate God|hate Yahweh/);
    expect(lesson.lesson).toMatch(/cited that last line as First Corinthians; its words are in First Timothy/);
    expect(lesson.lesson).toMatch(/which he cited as Second Corinthians/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
