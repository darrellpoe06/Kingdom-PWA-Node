// L619 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll619-greater-is-he-that-is-in-you-the-unseen-world-without.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll619-greater-is-he-that-is-in-you-the-unseen-world-without',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 619,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 John 4:4', 'greater is he that is in you, than he that is in the world'],
    ['Luke 10:20', 'rejoice, because your names are written in heaven'],
    ['James 4:7', 'Resist the devil, and he will flee from you'],
    ['2 Timothy 1:7', 'God hath not given us the spirit of fear; but of power, and of love, and of a sound mind'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good.'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L619 — his question answered, the claims tested, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('no illness is called a spirit, Enoch is not quoted, and Daniel is read back as chapter 10', () => {
    expect(reader()).not.toMatch(/bipolar/i);
    expect(lesson.lesson).toMatch(/Enoch is not Scripture/);
    expect(lesson.lesson).toMatch(/the passage is Daniel 10/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-24/);
  });
});

