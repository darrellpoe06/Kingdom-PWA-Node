// L589 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll589-the-people-had-a-mind-to-work-black-capitalism-in-1968-a.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll589-the-people-had-a-mind-to-work-black-capitalism-in-1968-a',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 589,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Nehemiah 4:6', 'for the people had a mind to work'],
    ['Nehemiah 2:18', 'Let us rise up and build'],
    ['Ecclesiastes 4:9', 'Two are better than one'],
    ['Ecclesiastes 4:12', 'a threefold cord is not quickly broken'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L589 — the record read back, the reading of motive weighed and not adopted, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man/);
    }
  });
  it('the governor is named as read back, not as Whisper heard him; the poster is not named; motive is the speaker’s', () => {
    expect(reader()).not.toMatch(/Bremmer|Jice|Johnson/);
    expect(lesson.lesson).toMatch(/Andrew Brimmer, the first African-American member of the Federal Reserve Board/);
    expect(lesson.lesson).toMatch(/never a judgment on any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
