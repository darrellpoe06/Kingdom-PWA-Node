// L686 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll686-doers-of-the-word-and-not-hearers-only-the-promises-without.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll686-doers-of-the-word-and-not-hearers-only-the-promises-without',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 686,
  added: '2026-12-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['James 1:22', 'be ye doers of the word, and not hearers only'],
    ['Luke 6:46', 'why call ye me, Lord, Lord, and do not the things which I say?'],
    ['Romans 12:2', 'be ye transformed by the renewing of your mind'],
    ['John 14:15', 'If ye love me, keep my commandments'],
    ['1 John 1:9', 'If we confess our sins, he is faithful and just to forgive us our sins'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L686 — hearers and doers, calling Him Lord, the promises without the commandments, and such were some of you', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the door is open in every band, the child band names no sexual sin, no book is named, no camp is staged, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    for (const text of bands()) expect(text).toMatch(/1 John 1:9/);
    expect(lesson.levels.child).not.toMatch(/sexual|lesbian|same-sex|fornication|lascivious/i);
    expect(reader()).not.toMatch(/once saved,? always saved/i);
    expect(lesson.lesson).toMatch(/no one sin|not one sin singled out|not one sin only/);
    // Darrell named her: "It should start out and say her name... She said it. She put it online." (2026-12-31)
    expect(reader()).not.toMatch(/\bAsia Star[^.]{0,40}\b(he|him|his|they|their|them)\b/);
    for (const n of ['L343', 'L596']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-30/);
  });
});
