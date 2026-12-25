// L623 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll623-he-beareth-not-the-sword-in-vain-a-police-review-site-a.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll623-he-beareth-not-the-sword-in-vain-a-police-review-site-a',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 623,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 13:4', 'For he is the minister of God to thee for good.'],
    ['Luke 3:14', 'Do violence to no man, neither accuse any falsely'],
    ['Deuteronomy 16:20', 'That which is altogether just shalt thou follow'],
    ['Exodus 23:1', 'Thou shalt not raise a false report'],
    ['Micah 6:8', 'to do justly, and to love mercy, and to walk humbly with thy God'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L623 — the record tested, the guard against false witness, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('no accused officer or founder is named, the site is not promoted, and both halves of the count are held', () => {
    expect(reader()).not.toMatch(/https?:|\.com\b|merch|hoodie|fundrais/i);
    expect(lesson.lesson).toMatch(/an accusation is not a conviction/);
    expect(lesson.lesson).toMatch(/more than 100 were not/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

