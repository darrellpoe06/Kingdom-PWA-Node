// L709 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll709-thou-shalt-meditate-therein-day-and-night-the-step-between.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll709-thou-shalt-meditate-therein-day-and-night-the-step-between',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 709,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Joshua 1:8', 'thou shalt meditate therein day and night'],
    ['James 1:22', 'But be ye doers of the word, and not hearers only'],
    ['2 Corinthians 10:5', 'bringing into captivity every thought to the obedience of Christ'],
    ['Philippians 4:8', 'think on these things'],
    ['Isaiah 26:3', 'whose mind is stayed on thee'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L709 — meditate then do, the imagination brought captive, and visions tested', () => {
  it('every band carries the order of Joshua 1:8, the doer, and the captive thought', () => {
    for (const t of bands()) {
      expect(t).toContain('thou shalt meditate therein day and night');
      expect(t).toContain('But be ye doers of the word, and not hearers only');
      expect(t).toContain('bringing into captivity every thought to the obedience of Christ');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('keeps the Hebrew word study the speaker’s and tests every vision by the Word', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/word study is the speaker’s/);
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) expect(t).toContain('To the law and to the testimony');
    expect(reader()).not.toMatch(/Comment or DM|Seeds/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L395', 'L596', 'L536']) expect(lesson.lesson).toContain(id);
  });
});
