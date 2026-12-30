// L645 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll645-boast-not-against-the-branches-disagreement-without-hatred.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll645-boast-not-against-the-branches-disagreement-without-hatred',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 645,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 11:18', 'Boast not against the branches'],
    ['John 4:22', 'salvation is of the Jews'],
    ['Luke 23:34', 'Father, forgive them; for they know not what they do'],
    ['Ezekiel 18:20', 'The son shall not bear the iniquity of the father'],
    ['Leviticus 19:34', 'thou shalt love him as thyself'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L645 — boast not against the branches, no people held guilty, every passage in its setting, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the sibling is named, the cry is read in its setting, and no promise is handed to a nation today', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/WHAT WAS SENT/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/L465 \(One Law for the Stranger, No Hatred of a People\)/);
    expect(lesson.lesson).toMatch(/THE CROWD’S CRY IN ITS SETTING/);
    expect(lesson.lesson).toMatch(/hands no promise made to the Israel of the Word to a nation today/);
    expect(lesson.lesson).toMatch(/not a name for any people today/);
    expect(lesson.lesson).toMatch(/No hostility is shown here toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
