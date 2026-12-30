// L542 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll542-justice-and-judgment-are-the-habitation-of-thy-throne-one.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll542-justice-and-judgment-are-the-habitation-of-thy-throne-one',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 542,
  added: '2026-12-22',
  spine: [
    ['Psalms 89:14', 'Justice and judgment are the habitation of thy throne'],
    ['Genesis 18:19', 'to do justice and judgment'],
    ['Amos 5:24', 'let judgment run down as waters, and righteousness as a mighty stream'],
    ['Amos 7:8', 'Behold, I will set a plumbline in the midst of my people'],
    ['Deuteronomy 1:17', 'Ye shall not respect persons in judgment'],
  ],
});
