// L512 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll512-this-is-my-infirmity-psalm-77-as-a-pattern-of-lament-sorrow.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll512-this-is-my-infirmity-psalm-77-as-a-pattern-of-lament-sorrow',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 512,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 77:10', 'This is my infirmity'],
    ['Psalms 77:2', 'my soul refused to be comforted'],
    ['Psalms 77:11', 'I will remember the works of the LORD'],
    ['Psalms 62:8', 'pour out your heart before him'],
    ['2 Corinthians 10:5', 'bringing into captivity every thought'],
    ['John 11:35', 'Jesus wept'],
  ],
});
