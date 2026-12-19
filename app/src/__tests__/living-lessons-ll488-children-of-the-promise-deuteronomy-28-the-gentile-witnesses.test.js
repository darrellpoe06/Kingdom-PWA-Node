// L488 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll488-children-of-the-promise-deuteronomy-28-the-gentile-witnesses.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll488-children-of-the-promise-deuteronomy-28-the-gentile-witnesses',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 488,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 9:8', 'the children of the promise are counted for the seed'],
    ['Galatians 3:7', 'they which are of faith, the same are the children of Abraham'],
    ['Luke 7:9', 'I have not found so great faith, no, not in Israel'],
    ['Romans 11:18', 'Boast not against the branches'],
    ['Galatians 3:29', 'And if ye be Christ’s, then are ye Abraham’s seed'],
  ],
});
