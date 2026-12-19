// L503 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll503-she-considereth-a-field-and-buyeth-it-the-corner-store-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll503-she-considereth-a-field-and-buyeth-it-the-corner-store-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 503,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 31:16', 'She considereth a field, and buyeth it'],
    ['Proverbs 11:26', 'blessing shall be upon the head of him that selleth it'],
    ['Deuteronomy 2:6', 'Ye shall buy meat of them for money'],
    ['Luke 6:31', 'as ye would that men should do to you'],
    ['Proverbs 13:11', 'he that gathereth by labour shall increase'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
  ],
});
