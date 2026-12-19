// L508 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll508-rooted-and-built-up-steady-legs-the-weak-side-trained-first.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll508-rooted-and-built-up-steady-legs-the-weak-side-trained-first',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 508,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Colossians 2:7', 'Rooted and built up in him'],
    ['Jeremiah 17:8', 'spreadeth out her roots by the river'],
    ['Matthew 7:25', 'it fell not: for it was founded upon a rock'],
    ['Hebrews 12:13', 'let it rather be healed'],
    ['Ephesians 6:13', 'having done all, to stand'],
    ['1 Corinthians 6:19', 'your body is the temple of the Holy Ghost'],
  ],
});
