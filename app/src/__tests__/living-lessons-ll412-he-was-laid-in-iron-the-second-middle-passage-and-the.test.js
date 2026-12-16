// L412 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll412-he-was-laid-in-iron-the-second-middle-passage-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll412-he-was-laid-in-iron-the-second-middle-passage-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 412,
  added: '2026-12-16',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 105:18', 'he was laid in iron'],
    ['Genesis 37:28', 'and sold Joseph to the Ishmeelites for twenty pieces of silver'],
    ['Exodus 21:16', 'he that stealeth a man, and selleth him'],
    ['Exodus 3:7', 'I have surely seen the affliction of my people'],
    ['Psalms 68:6', 'God setteth the solitary in families'],
    ['Luke 4:18', 'to preach deliverance to the captives'],
  ],
});
