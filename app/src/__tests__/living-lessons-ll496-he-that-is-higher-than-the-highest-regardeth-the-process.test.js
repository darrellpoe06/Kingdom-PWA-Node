// L496 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll496-he-that-is-higher-than-the-highest-regardeth-the-process.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll496-he-that-is-higher-than-the-highest-regardeth-the-process',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 496,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ecclesiastes 5:8', 'he that is higher than the highest regardeth'],
    ['Genesis 31:7', 'changed my wages ten times'],
    ['Jeremiah 32:10', 'I subscribed the evidence, and sealed it, and took witnesses'],
    ['Esther 6:2', 'And it was found written'],
    ['Psalms 75:7', 'he putteth down one, and setteth up another'],
  ],
});
