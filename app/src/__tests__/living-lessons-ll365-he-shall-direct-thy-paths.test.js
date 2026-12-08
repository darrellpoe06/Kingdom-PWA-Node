// L365 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll365-he-shall-direct-thy-paths.js';
import { livingLessonGate, BANDS } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll365-he-shall-direct-thy-paths',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 365,
  added: '2026-12-01',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 3:6', 'he shall direct thy paths'],
    ['Proverbs 3:5', 'lean not unto thine own understanding'],
    ['1 Corinthians 2:16', 'But we have the mind of Christ'],
    ['Philippians 4:8', 'whatsoever things are true'],
    ['2 Corinthians 10:5', 'bringing into captivity every thought to the obedience of Christ'],
    ['Romans 12:2', 'be ye transformed by the renewing of your mind'],
    ['Isaiah 26:3', 'whose mind is stayed on thee'],
    ['Isaiah 43:19', 'I will even make a way in the wilderness'],
  ],
});

// What is particular to L365: the research is tiered, and the teaser is not overclaimed.
describe('L365 — the neuroscience is tiered and the forward is not overclaimed', () => {
  it('the adult lesson marks the research as reported, and UNCHECKED names every study and a date', () => {
    expect(lesson.lesson).toMatch(/reported/);
    for (const who of ['Maguire', 'Draganski', 'Lally', 'Lieberman', 'Arnsten', 'Parasuraman', 'Gollwitzer']) {
      expect(lesson.lesson).toContain(who);
      expect(UNCHECKED).toContain(who);
    }
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
  it('says plainly that only the teaser was read', () => {
    expect(lesson.lesson).toMatch(/read only that teaser/);
    expect(lesson.inApp).toMatch(/Only the teaser was read/);
  });
  it('every band teaches the four-step sequence and the AI-as-scaffold boundary appears in the adult lesson', () => {
    for (const b of BANDS) for (const step of ['NOTICE', 'TEST', 'CAPTURE', 'REDIRECT']) expect(lesson.levels[b]).toContain(step);
    expect(lesson.lesson).toMatch(/scaffold/);
  });
});
