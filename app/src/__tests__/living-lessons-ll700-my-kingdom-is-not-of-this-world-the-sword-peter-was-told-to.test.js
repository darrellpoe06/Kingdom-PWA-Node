// L700 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll700-my-kingdom-is-not-of-this-world-the-sword-peter-was-told-to.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll700-my-kingdom-is-not-of-this-world-the-sword-peter-was-told-to',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 700,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 18:36', 'My kingdom is not of this world'],
    ['Matthew 26:52', 'Put up again thy sword into his place'],
    ['Revelation 1:1', 'The Revelation of Jesus Christ'],
    ['Romans 12:19', 'Vengeance is mine; I will repay, saith the Lord'],
    ['Revelation 19:11', 'in righteousness he doth judge and make war'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L700 — one Lord in every book, His kingdom not of this world, and judgment His', () => {
  it('every band carries His kingdom, the sword put up, and vengeance left to Him', () => {
    for (const t of bands()) {
      expect(t).toContain('My kingdom is not of this world');
      expect(t).toContain('Put up again thy sword into his place');
      expect(t).toContain('The Revelation of Jesus Christ');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('teaches the soldier’s place from the Word, and keeps the early-church history the speaker’s', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) expect(t).toContain('Do violence to no man');
    expect(lesson.lesson).toMatch(/history of the early church is the speaker’s claim/);
  });

  it('names no political figure or movement in our voice', () => {
    expect(reader()).not.toMatch(/Kirk|Christian nationalis|Republican|Democrat|MAGA/i);
    expect(lesson.lesson).toMatch(/this lesson names no one/);
  });

  it('names its sibling and does not re-teach it', () => {
    expect(lesson.lesson).toContain('L535');
  });
});
