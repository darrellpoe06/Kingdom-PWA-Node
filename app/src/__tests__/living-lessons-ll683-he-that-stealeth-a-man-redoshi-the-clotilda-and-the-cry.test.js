// L683 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll683-he-that-stealeth-a-man-redoshi-the-clotilda-and-the-cry.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll683-he-that-stealeth-a-man-redoshi-the-clotilda-and-the-cry',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 683,
  added: '2026-12-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Exodus 21:16', 'he that stealeth a man, and selleth him'],
    ['Exodus 2:24', 'And God heard their groaning'],
    ['Psalms 68:5', 'A father of the fatherless'],
    ['Psalms 78:4', 'We will not hide them from their children'],
    ['1 Timothy 1:10', 'menstealers'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L683 — the stealing of a man, a law broken for gain, the cry He hears, and the charge to tell the next generation', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\./);
    }
  });
  it('the name and year follow the record, the verdicts stay in their setting, the poster gets no pronoun, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/Ridochi/);
    expect(lesson.lesson).toMatch(/The reel’s machine transcript says 1960; the caption and the record say 1860/);
    expect(lesson.lesson).toMatch(/Those words were spoken to those nations in their own setting/);
    expect(lesson.lesson).toMatch(/a girl of about twelve in 1860 would have been in her late eighties in 1937/);
    expect(reader()).not.toMatch(/\bthe poster[^.]{0,40}\b(he|she|him|her|his)\b/);
    for (const n of ['L412', 'L660', 'L612']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-30/);
  });
});
