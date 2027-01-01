// L692 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll692-they-twain-shall-be-one-flesh-two-homes-brought-into-one-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll692-they-twain-shall-be-one-flesh-two-homes-brought-into-one-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 692,
  added: '2026-12-31',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 2:24', 'and they shall be one flesh'],
    ['Romans 12:10', 'in honour preferring one another'],
    ['Philippians 2:4', 'Look not every man on his own things, but every man also on the things of others'],
    ['1 Corinthians 13:5', 'seeketh not her own'],
    ['Ephesians 4:2', 'forbearing one another in love'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L692 — leave and cleave, the things of others, forbearing in love, words that build, and whose righteousness', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('both homes are honored, no people is characterized, the child band speaks of families not a troubled marriage, Luke 17:10 stays in its setting, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/immigrants? (are|always|never)|immigrant families/i);
    expect(lesson.lesson).toMatch(/this lesson does not speak of any people as a whole/);
    expect(lesson.lesson).toMatch(/Neither home is ranked here/);
    expect(lesson.levels.child).not.toMatch(/demoniz|crazy soup|judged|hurt each other/i);
    expect(lesson.lesson).toMatch(/In its setting, Jesus taught His disciples to say of their own service to Him/);
    for (const n of ['L687', 'L688', 'L380', 'L443']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-31/);
  });
});
