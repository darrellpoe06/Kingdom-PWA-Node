// L644 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll644-they-that-make-them-are-like-unto-them-the-old-idol-in-a-new.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll644-they-that-make-them-are-like-unto-them-the-old-idol-in-a-new',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 644,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 115:8', 'They that make them are like unto them'],
    ['Isaiah 44:17', 'Deliver me; for thou art my god'],
    ['Romans 1:25', 'worshipped and served the creature more than the Creator'],
    ['John 15:5', 'without me ye can do nothing'],
    ['Genesis 1:27', 'in the image of God created he him'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L644 — the old idol in a new form, the image in us, the vine, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('what was sent is worked, the accounts stay the clips’, and no one is named a fulfilled prophecy', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(lesson.lesson).toMatch(/WHAT WAS SENT/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(lesson.lesson).toMatch(/names no person as a fulfilled prophecy/);
    expect(reader()).not.toMatch(/\bantichrist\b/i);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});
