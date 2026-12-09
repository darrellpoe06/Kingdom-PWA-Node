// L400 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll400-liberty-proclaimed-and-taken-back-reconstruction-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll400-liberty-proclaimed-and-taken-back-reconstruction-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 400,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Jeremiah 34:8', 'to proclaim liberty unto them'],
    ['Jeremiah 34:11', 'But afterward they turned'],
    ['Deuteronomy 15:13', 'thou shalt not let him go away empty'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['Ecclesiastes 4:1', 'they had no comforter'],
    ['John 8:36', 'ye shall be free indeed'],
  ],
});
