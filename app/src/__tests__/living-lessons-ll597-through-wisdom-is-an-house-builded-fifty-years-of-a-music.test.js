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
  it('every band is weighed by the Word, answers why He allows it, and judges fruit without condemning', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      // Judge the fruit, never dodge it, and never condemn the man (John 7:24; DR-2284).
      expect(text).toMatch(/LOOK AT THE FRUIT\.|HOW (TO|WE) JUDGE/);
      expect(text).toMatch(/by their fruits ye shall know them|Ye shall know them by their fruits/);
      expect(text).not.toMatch(/no verdict on|verdict on any heart/);
    }
  });
  it('he is heard first (Proverbs 1), the speaker is not named, and every band corrects the one charge against a people', () => {
    expect(reader()).not.toMatch(/publishing house|Chaka|Zulu|exterminat|porn/i);
    for (const text of bands()) expect(text).toMatch(/Deuteronomy 24:16|own sin/);
    for (const text of bands()) expect(text).toMatch(/Proverbs 1:1[1-9]/);
    expect(lesson.lesson).toMatch(/L589 already teaches/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
