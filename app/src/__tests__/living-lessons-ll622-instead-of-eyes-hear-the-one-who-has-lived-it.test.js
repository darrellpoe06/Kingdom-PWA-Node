// L622 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), then what is particular to it.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll622-instead-of-eyes-hear-the-one-who-has-lived-it.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll622-instead-of-eyes-hear-the-one-who-has-lived-it',
  lesson,
  ORDER,
  ADDED,
  minQuoted: 85,
  order: 622,
  added: '2026-12-24',
  spine: [
    ['Numbers 10:31', 'thou mayest be to us instead of eyes.'],
    ['Deuteronomy 32:7', 'ask thy father, and he will shew thee; thy elders, and they will tell thee.'],
    ['1 Kings 12:8', 'forsook the counsel of the old men'],
    ['John 9:25', 'one thing I know, that, whereas I was blind, now I see.'],
    ['John 6:12', 'Gather up the fragments that remain, that nothing be lost.'],
    ['Proverbs 11:1', 'A false balance is abomination to the LORD: but a just weight is his delight.'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good.'],
  ],
});

describe('L622: what is particular to it', () => {
  const texts = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every text keeps both halves: hear them, and the Word judges', () => {
    for (const t of texts) {
      expect(t).toMatch(/\bask/i);
      expect(t).toMatch(/Word/);
      expect(t, 'age is not the judge').toMatch(/can be wrong|doesn't make you right|wrong for a long time|sincerely wrong|do not make a person right/);
    }
  });
  it('the freight example holds both sides and names no one', () => {
    for (const w of ['can be honest pay', 'a broker with just as many years', 'sign that right away']) expect(lesson.lesson).toContain(w);
  });
  it('proportion: the main thing once, and research kept apart from what was said', () => {
    expect(lesson.lesson).toContain('one honest telling of it is enough');
    expect(lesson.lesson).toContain('Keep them apart and label them');
  });
});
