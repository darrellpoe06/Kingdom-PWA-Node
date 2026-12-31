// L691 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477),
// and below it what is particular to this lesson: both halves of the order, in every band.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll691-especially-unto-them-who-are-of-the-household-of-faith-the.js';
import { lessonPoints } from '../lib/lesson-format.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll691-especially-unto-them-who-are-of-the-household-of-faith-the',
  lesson,
  ORDER,
  ADDED,
  order: 691,
  added: '2026-12-31',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Galatians 6:10', 'let us do good unto all men, especially unto them who are of the household of faith'],
    ['Luke 3:11', 'He that hath two coats, let him impart to him that hath none'],
    ['Acts 9:39', 'shewing the coats and garments which Dorcas made, while she was with them'],
    ['Deuteronomy 15:11', 'Thou shalt open thine hand wide unto thy brother'],
    ['1 John 3:18', 'in deed and in truth'],
  ],
});

describe('L691 — each other first, and then everyone', () => {
  const bands = [lesson.lesson, ...Object.values(lesson.levels)];
  it('every band holds both halves, is weighed by the Word, closes on the Lamb and says why He allows it', () => {
    for (const t of bands) {
      expect(t).toMatch(/Matthew 5:4[67]/);
      expect(t).toContain('WEIGHED BY THE WORD.');
      expect(t).toMatch(/THE LAMB\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the speaker is handed every point, in the lesson and in every band', () => {
    // A heading that opened with FIRST was once read as a numbering scheme and hid all the others.
    expect(lessonPoints(lesson.lesson).length).toBeGreaterThanOrEqual(17);
    for (const t of Object.values(lesson.levels)) expect(lessonPoints(t).length).toBeGreaterThanOrEqual(12);
  });
  it('says the sharing was voluntary and says what Malachi and 1 Corinthians were about before drawing from them', () => {
    expect(lesson.lesson).toMatch(/Nobody was forced\./);
    expect(lesson.lesson).toMatch(/That was about the altar\./);
    expect(lesson.levels.senior).toMatch(/in the matter of the Lord’s supper/);
  });
  it('names its siblings once and names no member who gave or received', () => {
    for (const n of ['L548', 'L402', 'L503']) expect(lesson.lesson.split(n)).toHaveLength(2);
    expect(JSON.stringify(lesson)).not.toMatch(/Clarence|Deacon Smith/);
  });
});
