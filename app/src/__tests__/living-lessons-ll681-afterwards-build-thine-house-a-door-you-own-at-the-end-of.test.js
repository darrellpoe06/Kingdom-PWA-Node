// L681 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll681-afterwards-build-thine-house-a-door-you-own-at-the-end-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll681-afterwards-build-thine-house-a-door-you-own-at-the-end-of',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 681,
  added: '2026-12-29',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 24:27', 'afterwards build thine house'],
    ['Matthew 7:24', 'a wise man, which built his house upon a rock'],
    ['Ecclesiastes 11:6', 'thou knowest not whether shall prosper, either this or that'],
    ['Proverbs 27:2', 'Let another man praise thee, and not thine own mouth'],
    ['Proverbs 22:1', 'A good name is rather to be chosen than great riches'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L681 — build in order, a door you own, many honest doors, a good name carried by others', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\./);
    }
  });
  it('the numbers are tested and kept as reported, no brand is named in our voice, the promises stay in their setting, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/Amazon|Buc-ee|Shopify|ChatGPT|Google|Klaviyo|Ahrefs|Ruler Analytics|ClickFunnels|YouTube|Instagram/);
    expect(lesson.lesson).toMatch(/181 times 650,000 is about 117\.7 million/);
    expect(lesson.lesson).toMatch(/172 and 68 do make 240/);
    expect(lesson.lesson).toMatch(/Agreeing with itself is not the same as being proven/);
    expect(lesson.lesson).toMatch(/spoken to His people in their own setting/);
    expect(reader()).not.toMatch(/\bthe narrator[^.]{0,40}\b(he|she|him|her|his)\b/);
    for (const n of ['L628', 'L675', 'L624', 'L650', 'L676', 'Builder’s Road']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-29/);
  });
});
