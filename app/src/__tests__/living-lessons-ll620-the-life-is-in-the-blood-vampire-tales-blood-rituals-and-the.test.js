// L620 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll620-the-life-is-in-the-blood-vampire-tales-blood-rituals-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll620-the-life-is-in-the-blood-vampire-tales-blood-rituals-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 620,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Leviticus 17:11', 'For the life of the flesh is in the blood'],
    ['Ephesians 1:7', 'In whom we have redemption through his blood'],
    ['1 Peter 1:19', 'the precious blood of Christ, as of a lamb without blemish and without spot'],
    ['John 11:25', 'I am the resurrection, and the life'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good.'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L620 — the Word on blood, the claims tested, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('named living people are left out, giving blood is not discouraged, and Esau stays in his setting', () => {
    expect(reader()).not.toMatch(/King Charles|Megan Fox|Hillary|Clinton|Epstein|King of Spain|Borb/i);
    expect(lesson.lesson).toMatch(/giving blood saves lives/);
    expect(lesson.lesson).toMatch(/not handed to any people or state today/);
    expect(lesson.lesson).toMatch(/THE CLAIMS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});

