// L651 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll651-ye-are-all-one-in-christ-jesus-christian-before-black-one.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll651-ye-are-all-one-in-christ-jesus-christian-before-black-one',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 651,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Galatians 3:28', 'ye are all one in Christ Jesus'],
    ['1 Corinthians 12:12', 'For as the body is one, and hath many members'],
    ['Colossians 3:11', 'Christ is all, and in all'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
    ['Acts 15:19', 'that we trouble not them, which from among the Gentiles are turned to God'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L651 — one in Christ without erasing the people He made, the council, every tradition tested, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the panelists are named by role, the record is tiered, the capped text is said, and no people is treated with hostility', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/named here by role/);
    expect(lesson.lesson).toMatch(/The stored text ends mid-way, and only what is stored is taught/);
    expect(lesson.lesson).toMatch(/THE HISTORY TESTED/);
    expect(lesson.lesson).toMatch(/never a judgment on a people/);
    expect(reader()).not.toMatch(/Richardson|Robertson|Bett+on|Tyron|Trump|Kirk/);
    expect(lesson.lesson).toMatch(/No hostility is shown here toward any people/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

// Darrell 2026-12-26: "I don't really like this title because of what it says... if they didn't read it... it could
// seem like that is being promoted". The saying is weighed inside the lesson; no title or opening line carries it.
describe('LL651: the title says what the lesson teaches', () => {
  it('the saying it weighs is never its title, at any age', () => {
    expect(lesson.title).toMatch(/^Ye Are All One in Christ Jesus: Christian and Black, Not a Fight, and He Called It Very Good$/);
    const openings = [lesson.title, lesson.bigIdea, lesson.lesson, ...Object.values(lesson.levels)].map((t) => t.slice(0, 100));
    for (const o of openings) expect(o).not.toMatch(/christian before black/i);
  });
});
