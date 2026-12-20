// L465 — REBUILT IN PLACE 2026-12-19 (DR-2087, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day: the spine in
// every band, every quotation verbatim, our voice naming Yahweh, the three talk-together
// directions per band, real band shares, two parables and ten questions. The house-built
// test (DR-2012) pinned spans of a lesson that no longer exists; this one pins the rebuild.
import { it, expect } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll465-understanding-jewish-identity-and-race-in-historical-context.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll465-understanding-jewish-identity-and-race-in-historical-context',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 465,
  added: '2026-12-16',
  spine: [
    ['Acts 17:26', 'hath made of one blood all nations'],
    ['Exodus 12:49', 'One law shall be to him that is homeborn, and unto the stranger'],
    ['1 John 4:20', 'he is a liar'],
    ['Ezekiel 18:20', 'The soul that sinneth'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

it('the rebuild hands no promise spoken to the Israel of the Word to a nation today (DR-2084)', () => {
  const text = [lesson.lesson, ...Object.values(lesson.levels)].join(' ');
  expect(text).not.toMatch(/Isaiah 14:2[^)]*\)[^.]*(Somali|today)/i);
  expect(lesson.lesson).toMatch(/Those promises belong to the people and the setting Yahweh named/);
});
