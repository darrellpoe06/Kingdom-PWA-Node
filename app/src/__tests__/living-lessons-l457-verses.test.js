// L457 — REBUILT IN PLACE 2026-12-19 (DR-2094, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted one verse five times in a field; the rebuild teaches Christ the temple,
// Daniel 9 read whole and the martyrs of the East, and never relays the captions' 1553.
import { it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll457-the-importance-of-biblical-interpretation-aligning-belief-with-scripture.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll457-the-importance-of-biblical-interpretation-aligning-belief-with-scripture',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 457,
  added: '2026-12-16',
  spine: [
    ['John 2:19', 'Destroy this temple, and in three days I will raise it up'],
    ['John 2:21', 'he spake of the temple of his body'],
    ['Hebrews 10:12', 'offered one sacrifice for sins for ever'],
    ['1 Corinthians 3:16', 'the temple of God'],
    ['Revelation 2:10', 'be thou faithful unto death, and I will give thee a crown of life'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

it('gives the fall of Constantinople as 1453, never the captions’ 1553', () => {
  const all = JSON.stringify(lesson);
  expect(all).not.toMatch(/1553/);
  expect(lesson.lesson).toMatch(/Constantinople fell in 1453/);
});
