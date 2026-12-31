// L690 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll690-he-that-answereth-a-matter-before-he-heareth-it-a-word.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll690-he-that-answereth-a-matter-before-he-heareth-it-a-word',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 690,
  added: '2026-12-31',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 18:13', 'He that answereth a matter before he heareth it, it is folly and shame unto him'],
    ['Proverbs 14:15', 'The simple believeth every word'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['John 7:24', 'judge righteous judgment'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L690 — hear before answering, come and see, prove all things, the sleight of men, and the truth that makes free', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the record is tiered, the caption’s limit is kept, no system or party is named, the speaker gets no pronoun, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/communis|capitalis|socialis|Democrat|Republican|liberal|conservative/i);
    expect(lesson.lesson).toMatch(/does not show the agency was behind that change/);
    expect(lesson.lesson).toMatch(/The 1952 document and the 2024 magazine article the caption cites were not read here/);
    expect(lesson.lesson).toMatch(/We take no side here in any party’s or nation’s politics/);
    expect(reader()).not.toMatch(/\bMary Llaneta\b[^.]{0,12}\b(she|he)\b/);
    for (const n of ['L643', 'L384', 'L481']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-31/);
  });
});
