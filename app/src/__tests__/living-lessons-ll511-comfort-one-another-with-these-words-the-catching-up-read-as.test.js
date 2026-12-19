// L511 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll511-comfort-one-another-with-these-words-the-catching-up-read-as.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll511-comfort-one-another-with-these-words-the-catching-up-read-as',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 511,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Thessalonians 4:18', 'comfort one another with these words'],
    ['1 Thessalonians 4:17', 'caught up together with them in the clouds'],
    ['1 Thessalonians 4:13', 'even as others which have no hope'],
    ['1 John 4:18', 'perfect love casteth out fear'],
    ['John 14:3', 'I will come again, and receive you unto myself'],
    ['John 10:28', 'neither shall any man pluck them out of my hand'],
  ],
});
