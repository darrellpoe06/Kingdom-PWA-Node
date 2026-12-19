// L492 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll492-by-faith-enoch-was-translated-the-watchers-the-giants-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll492-by-faith-enoch-was-translated-the-watchers-the-giants-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 492,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 5:24', 'he was not; for God took him'],
    ['Hebrews 11:5', 'By faith Enoch was translated'],
    ['Jude 1:14', 'with ten thousands of his saints'],
    ['Jude 1:6', 'the angels which kept not their first estate'],
    ['Mark 1:27', 'with authority commandeth he even the unclean spirits, and they do obey him'],
  ],
});
