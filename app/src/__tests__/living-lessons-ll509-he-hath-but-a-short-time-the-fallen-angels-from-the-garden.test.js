// L509 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll509-he-hath-but-a-short-time-the-fallen-angels-from-the-garden.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll509-he-hath-but-a-short-time-the-fallen-angels-from-the-garden',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 509,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Revelation 12:12', 'hath but a short time'],
    ['Genesis 3:15', 'it shall bruise thy head'],
    ['Luke 10:18', 'as lightning fall from heaven'],
    ['Ephesians 6:12', 'we wrestle not against flesh and blood'],
    ['Daniel 10:12', 'thy words were heard'],
    ['1 John 4:4', 'greater is he that is in you, than he that is in the world'],
  ],
});
