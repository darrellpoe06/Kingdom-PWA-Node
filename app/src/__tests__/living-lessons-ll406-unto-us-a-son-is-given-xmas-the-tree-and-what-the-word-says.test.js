// L406 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll406-unto-us-a-son-is-given-xmas-the-tree-and-what-the-word-says',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 406,
  added: '2026-12-15',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 9:6', 'unto us a son is given'],
    ['Luke 1:33', 'of his kingdom there shall be no end'],
    ['Jeremiah 10:5', 'speak not'],
    ['Proverbs 30:6', 'Add thou not unto his words'],
    ['John 1:14', 'And the Word was made flesh'],
  ],
});
