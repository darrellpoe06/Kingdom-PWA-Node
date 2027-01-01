// L696 — the shared Living Lesson gate, and below it what is particular to this lesson (DR-2665).
import { describe, expect, it } from 'vitest';
import lesson, { ADDED, ORDER } from '../lib/living-lessons/ll696-which-is-the-great-commandment-when-every-answer-is-true.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll696-which-is-the-great-commandment-when-every-answer-is-true',
  lesson,
  ORDER,
  ADDED,
  order: 696,
  added: '2027-01-01',
  minQuoted: 90,
  spine: [
    ['Matthew 22:38', 'This is the first and great commandment.'],
    ['Matthew 22:39', 'Thou shalt love thy neighbour as thyself.'],
    ['1 Corinthians 13:13', 'the greatest of these is charity'],
    ['Luke 10:42', 'one thing is needful'],
    ['Hebrews 2:1', 'lest at any time we should let them slip'],
    ['Luke 10:37', 'Go, and do thou likewise.'],
    ['John 1:29', 'Behold the Lamb of God, which taketh away the sin of the world.'],
  ],
});

describe('L696 — every answer true, and one the most true', () => {
  const bands = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every band is weighed by the Word, closes on the Lamb, and says why He allows it', () => {
    for (const t of bands) for (const part of ['WEIGHED BY THE WORD.', 'THE LAMB.', 'Hebrews 10:12', 'WHY HE ALLOWS IT.', 'Darrell']) expect(t).toContain(part);
  });
  it('the study is told with its own numbers, and the five-minute one that went the other way is not left out', () => {
    for (const t of [lesson.lesson, lesson.levels.teen]) for (const n of ['81', '75', '61', '40']) expect(t).toContain(n);
    for (const k of ['youth', 'senior']) for (const n of ['61 percent', '40']) expect(lesson.levels[k]).toContain(n);
  });
});
