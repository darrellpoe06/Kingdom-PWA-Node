// L374 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll374-look-to-the-king-in-pain.js';
import { describe, it, expect } from 'vitest';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll374-look-to-the-king-in-pain',
  lesson,
  ORDER,
  ADDED,
  order: 374,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Philippians 4:11', 'I have learned, in whatsoever state I am, therewith to be content'],
    ['Ecclesiastes 3:1', 'To every thing there is a season'],
    ['Psalms 139:2', 'thou understandest my thought afar off'],
    ['2 Corinthians 5:7', 'we walk by faith, not by sight'],
    ['Psalms 12:6', 'purified seven times'],
    ['Psalms 119:71', 'It is good for me that I have been afflicted'],
  ],
});

describe('L374 — what is particular to this lesson', () => {
  it('is a spoken teaching rendered, never quoted, and says so', () => {
    expect(lesson.lesson).toMatch(/a teaching spoken by a man in a season of pain/);
    expect(lesson.lesson).toMatch(/set down here in his order/);
  });
  it('states the harm to a people as real and gives the teaching’s own answer, with no glory left for us', () => {
    for (const text of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toMatch(/Black people/);
      expect(text).toMatch(/sharpen a people into what He is creating/);
      expect(text).toContain('That no flesh should glory in his presence.');
    }
  });
  it('gives no reason for a death the Word does not give', () => {
    for (const text of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) {
      expect(text).toContain('The secret things belong unto the LORD our God');
    }
    expect(lesson.facilitator.howToRun).toMatch(/do not offer a reason the Word does not give/);
  });
  it('hands every band the frame: Yahweh made time and stands outside it, and he said stay connected, both ways', () => {
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior])
      expect(text).toContain('the worlds were framed by the word of God');
    expect(lesson.levels.child).toContain('from everlasting to everlasting, thou art God');
    expect(lesson.lesson).toMatch(/It is the Author speaking into the story from outside it/);
    expect(lesson.lesson).toMatch(/disconnected from the world while connected to the King’s way of seeing/);
    for (const text of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) expect(text).toContain('be not conformed to this world');
  });
  it('teaches the Word as adjusted to, never adjusted', () => {
    expect(lesson.lesson).toMatch(/use it to adjust yourself\. Do not adjust it\./);
    expect(lesson.lesson).toContain('Add thou not unto his words');
  });
});
