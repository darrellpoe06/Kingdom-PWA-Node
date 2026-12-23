// L597 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll597-through-wisdom-is-an-house-builded-fifty-years-of-a-music.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll597-through-wisdom-is-an-house-builded-fifty-years-of-a-music',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 597,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 24:3', 'Through wisdom is an house builded; and by understanding it is established'],
    ['Philippians 4:8', 'whatsoever things are pure, whatsoever things are lovely'],
    ['Deuteronomy 24:16', 'every man shall be put to death for his own sin'],
    ['Acts 10:34', 'no respecter of persons'],
    ['Proverbs 18:17', 'He that is first in his own cause seemeth just'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L597 — no people blamed, the speaker unnamed, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man|Yahweh judge hearts/);
    }
  });
  it('the line singling out a people is not carried, the speaker is not named, and every band answers it with the Word', () => {
    expect(reader()).not.toMatch(/Jewish|Jews\b|publishing house|Chaka|Zulu|exterminat|porn/i);
    for (const text of bands()) expect(text).toMatch(/Deuteronomy 24:16|own sin/);
    expect(lesson.lesson).toMatch(/L589 already teaches/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});

