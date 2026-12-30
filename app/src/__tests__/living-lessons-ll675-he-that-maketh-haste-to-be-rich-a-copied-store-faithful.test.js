// L675 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll675-he-that-maketh-haste-to-be-rich-a-copied-store-faithful.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll675-he-that-maketh-haste-to-be-rich-a-copied-store-faithful',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 675,
  added: '2026-12-27',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 28:20', 'he that maketh haste to be rich shall not be innocent'],
    ['Proverbs 13:11', 'he that gathereth by labour shall increase'],
    ['Ephesians 4:28', 'working with his hands the thing which is good'],
    ['Luke 16:10', 'He that is faithful in that which is least'],
    ['2 Corinthians 8:21', 'Providing for honest things'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L675 — haste and labour, another’s work and your own, honest dealing, weighed in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('no product or platform is advertised, the speaker is they/them, the claims stay theirs, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/Shopify|Claude|MakeUGC|AutoDS|ChatGPT|Instagram|TikTok/);
    expect(reader()).not.toMatch(/\bthe speaker[^.]{0,40}\b(he|him|his)\b/);
    expect(lesson.lesson).toMatch(/are the speaker’s own claims, not taught as fact here/);
    expect(lesson.lesson).toMatch(/comments are not sales/);
    for (const n of ['L628', 'L646']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-27/);
  });
});
