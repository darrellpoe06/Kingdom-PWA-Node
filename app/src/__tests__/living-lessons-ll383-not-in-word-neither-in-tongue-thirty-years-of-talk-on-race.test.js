// L383 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 383,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 John 3:18', 'let us not love in word, neither in tongue; but in deed and in truth'],
    ['James 1:22', 'be ye doers of the word, and not hearers only'],
    ['Proverbs 14:23', 'the talk of the lips tendeth only to penury'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['James 2:9', 'if ye have respect to persons, ye commit sin'],
    ['Ephesians 2:14', 'hath broken down the middle wall of partition between us'],
    ['Luke 10:37', 'Go, and do thou likewise'],
  ],
});
