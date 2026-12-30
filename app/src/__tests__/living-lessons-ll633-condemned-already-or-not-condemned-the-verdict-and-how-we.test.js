// L633 — the shared Living Lesson gate, then what is particular to it: no text
// gives the comfort without the warning, or the warning without the open door.
import { describe, it, expect } from 'vitest';
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll633-condemned-already-or-not-condemned-the-verdict-and-how-we.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll633-condemned-already-or-not-condemned-the-verdict-and-how-we',
  lesson,
  ORDER,
  ADDED,
  order: 633,
  added: '2026-12-25',
  minQuoted: 80,
  spine: [
    ['John 3:17', 'not his Son into the world to condemn the world'],
    ['John 3:18', 'He that believeth on him is not condemned: but he that believeth not is condemned already'],
    ['Romans 8:1', 'There is therefore now no condemnation to them which are in Christ Jesus'],
    ['John 5:22', 'hath committed all judgment unto the Son'],
    ['1 John 5:13', 'that ye may know that ye have eternal life'],
    ['John 15:5', 'the same bringeth forth much fruit'],
    ['Matthew 25:21', 'Well done, thou good and faithful servant'],
  ],
});

describe('L633: both halves, and the order of the thrones left open', () => {
  it('youth and up say many teachers hold two judgments, and leave the order to the elders or the Word', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.senior]) expect(t).toMatch(/elders/);
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/teachers/);
  });
  it('the teen text tells a reader in a dark place that it is not Him, and to tell someone that day', () => {
    expect(lesson.levels.teen).toMatch(/Tell someone you trust that same day/);
  });
});
