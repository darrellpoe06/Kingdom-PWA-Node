// L398 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll398-mercy-rejoiceth-against-judgment-the-all-season-soldier.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll398-mercy-rejoiceth-against-judgment-the-all-season-soldier',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 398,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['James 2:13', 'mercy rejoiceth against judgment'],
    ['Micah 6:8', 'to do justly, and to love mercy'],
    ['Luke 15:4', 'go after that which is lost'],
    ['Romans 12:21', 'overcome evil with good'],
    ['2 Timothy 2:3', 'endure hardness, as a good soldier'],
    ['1 John 3:18', 'in deed and in truth'],
    ['Psalms 126:5', 'They that sow in tears shall reap in joy'],
  ],
});
