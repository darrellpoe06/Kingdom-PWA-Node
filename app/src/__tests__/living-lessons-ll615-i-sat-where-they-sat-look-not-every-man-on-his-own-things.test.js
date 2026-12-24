// L615 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll615-i-sat-where-they-sat-look-not-every-man-on-his-own-things.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll615-i-sat-where-they-sat-look-not-every-man-on-his-own-things',
  lesson,
  ORDER,
  ADDED,
  minQuoted: 100,
  order: 615,
  added: '2026-12-24',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Philippians 2:4', 'Look not every man on his own things, but every man also on the things of others.'],
    ['Ezekiel 3:15', 'I sat where they sat'],
    ['Mark 10:51', 'What wilt thou that I should do unto thee?'],
    ['1 Samuel 16:7', 'man looketh on the outward appearance, but the LORD looketh on the heart'],
    ['Isaiah 5:20', 'Woe unto them that call evil good, and good evil'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L615: what is particular to it', () => {
  it('every text teaches asking over guessing, and keeps the hurt person safe', () => {
    for (const text of [lesson.lesson, ...Object.values(lesson.levels)]) {
      expect(text).toMatch(/\bask/i);
      expect(text, 'bearing a burden is never staying in harm').toMatch(/hurting you|hurt you|being hurt|harming you/);
    }
  });
  it('the figures carry their dates, and the good news in them is said', () => {
    for (const w of ['3,847', '36,004', 'as of August 2026', 'twenty-five experiments', 'real improvement']) expect(lesson.lesson).toContain(w);
  });
  it('justice runs both ways: the innocent and the guilty, the poor and the mighty', () => {
    for (const r of ['(Proverbs 17:15)', '(Leviticus 19:15)']) expect(lesson.lesson).toContain(r);
  });
});
