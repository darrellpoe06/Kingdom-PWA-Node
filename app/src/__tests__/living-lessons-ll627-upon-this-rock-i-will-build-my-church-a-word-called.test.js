// L627 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll627-upon-this-rock-i-will-build-my-church-a-word-called.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll627-upon-this-rock-i-will-build-my-church-a-word-called',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 627,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 16:18', 'upon this rock I will build my church'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['1 Corinthians 12:27', 'Now ye are the body of Christ, and members in particular.'],
    ['Revelation 22:16', 'I am the root and the offspring of David, and the bright and morning star.'],
    ['Matthew 6:10', 'Thy kingdom come. Thy will be done in earth, as it is in heaven.'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L627 — the word histories tested, the Bereans’ test, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the dictionaries are read back, the guest is not named, and group claims are not repeated', () => {
    expect(reader()).not.toMatch(/hoop|holler|Kundalini|Kali|California/i);
    expect(lesson.lesson).toMatch(/also spelled circe/);
    expect(lesson.lesson).toMatch(/Latin word meaning to name/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

