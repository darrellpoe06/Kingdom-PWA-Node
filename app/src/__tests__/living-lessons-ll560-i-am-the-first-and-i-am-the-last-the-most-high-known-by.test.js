// L560 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll560-i-am-the-first-and-i-am-the-last-the-most-high-known-by.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll560-i-am-the-first-and-i-am-the-last-the-most-high-known-by',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 560,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 44:6', 'I am the first, and I am the last'],
    ['John 1:3', 'All things were made by him'],
    ['Revelation 22:13', 'I am Alpha and Omega, the beginning and the end, the first and the last'],
    ['John 1:1', 'In the beginning was the Word'],
    ['John 20:28', 'My Lord and my God'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L560 — the Word explains the Word, and no word claim is taught unchecked', () => {
  it('every band carries WEIGHED BY THE WORD and judges no soul', () => {
    for (const [k, t] of Object.entries(lesson.levels)) expect(t, k).toMatch(/WEIGHED BY THE WORD/);
    expect(lesson.lesson).toMatch(/No verdict is passed on any people or any soul/);
  });
  it('the misheard references are read as the Word has them, and UNCHECKED names the untaught word claims', () => {
    expect(lesson.anchor.theme).toMatch(/1 Corinthians 1:24/);
    expect(JSON.stringify(lesson)).not.toMatch(/1 Corinthians 1:4\b|Isaiah 44:4\b/);
    expect(UNCHECKED).toMatch(/teaches neither claim/);
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
});
