// L403 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll403-let-him-that-glorieth-glory-in-this-borrowed-glory-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll403-let-him-that-glorieth-glory-in-this-borrowed-glory-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 403,
  added: '2026-12-15',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Jeremiah 9:24', 'let him that glorieth glory in this'],
    ['1 Corinthians 4:7', 'what hast thou that thou didst not receive'],
    ['2 Peter 2:3', 'make merchandise of you'],
    ['Proverbs 26:4', 'Answer not a fool according to his folly'],
    ['James 3:10', 'Out of the same mouth proceedeth blessing and cursing'],
    ['Galatians 3:28', 'ye are all one in Christ Jesus'],
  ],
});
