// L693 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// and below it what is particular to this lesson: the mechanics told right, and nobody shamed.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll693-ye-have-compassed-this-mountain-long-enough-the-loop-that.js';
import { lessonPoints } from '../lib/lesson-format.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll693-ye-have-compassed-this-mountain-long-enough-the-loop-that',
  lesson,
  ORDER,
  ADDED,
  order: 693,
  added: '2026-12-31',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Deuteronomy 2:3', 'Ye have compassed this mountain long enough: turn you northward'],
    ['John 14:6', 'I am the way, the truth, and the life'],
    ['1 Corinthians 12:26', 'whether one member suffer, all the members suffer with it'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
    ['Galatians 6:1', 'restore such an one in the spirit of meekness'],
    ['1 Corinthians 14:40', 'Let all things be done decently and in order'],
    ['Proverbs 26:20', 'where there is no talebearer, the strife ceaseth'],
  ],
});

describe('L693 — the loop, and the way out of one', () => {
  const bands = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every band is weighed by the Word, closes on the Lamb who was offered once, and says why He allows it', () => {
    for (const t of bands) {
      expect(t).toContain('WEIGHED BY THE WORD.');
      expect(t).toMatch(/THE LAMB\./);
      expect(t).toMatch(/Hebrews 10:12/);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the speaker is handed every point', () => {
    expect(lessonPoints(lesson.lesson).length).toBeGreaterThanOrEqual(17);
    for (const t of Object.values(lesson.levels)) expect(lessonPoints(t).length).toBeGreaterThanOrEqual(12);
  });
  it('keeps the mistake apart from the judgment, and the loop apart from the sound board', () => {
    expect(lesson.lesson).toMatch(/was a mistake and not a judgment/);
    expect(lesson.levels.teen).toMatch(/The wilderness was a judgment, and the cable was an accident\./);
    expect(lesson.lesson).toMatch(/the board was already missing/);
  });
  it("gives credit where credit is due, and says nobody's mistake by name (Darrell, 2027-01-01)", () => {
    for (const t of bands) {
      expect(t).toMatch(/Brother Clifton went up/);
      expect(t).not.toMatch(/(a|the) technician (was|is)/i);
    }
    expect(lesson.lesson).toMatch(/Bishop Gwin’s office/);
  });
  it('names its siblings once, guesses no port, and gives no address or make away', () => {
    for (const n of ['L537', 'L549', 'L613']) expect(lesson.lesson.split(n)).toHaveLength(2);
    expect(lesson.lesson).toMatch(/so this lesson does not guess/);
    expect(JSON.stringify(lesson)).not.toMatch(/192\.168|Netgear|Dell|Yamaha/i);
  });
});
