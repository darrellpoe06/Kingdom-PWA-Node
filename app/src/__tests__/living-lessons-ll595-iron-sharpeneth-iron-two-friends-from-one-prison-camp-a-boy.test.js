// L595 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll595-iron-sharpeneth-iron-two-friends-from-one-prison-camp-a-boy.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll595-iron-sharpeneth-iron-two-friends-from-one-prison-camp-a-boy',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 595,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 27:17', 'Iron sharpeneth iron; so a man sharpeneth the countenance of his friend'],
    ['Galatians 6:7', 'whatsoever a man soweth, that shall he also reap'],
    ['Deuteronomy 1:17', 'Ye shall not respect persons in judgment; but ye shall hear the small as well as the great'],
    ['Ezekiel 18:20', 'The soul that sinneth, it shall die'],
    ['Hebrews 13:3', 'Remember them that are in bonds, as bound with them'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L595 — accountability and one measure together, the friend unnamed, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any (man|judge)/);
    }
  });
  it('the private friend is not named, the earlier case stays with L98, and the creator’s claims are his', () => {
    expect(reader()).not.toMatch(/Rashawn|RaShawn|Clark|Collins|Lamar|Lloyd|Legleitner|Chase/);
    expect(lesson.lesson).toMatch(/L98 already taught/);
    expect(lesson.lesson).toMatch(/L501/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});

