// L510 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll510-before-abraham-was-i-am-what-jesus-said-of-himself-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll510-before-abraham-was-i-am-what-jesus-said-of-himself-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 510,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 8:58', 'Before Abraham was, I am'],
    ['Mark 14:62', 'I am: and ye shall see the Son of man'],
    ['Matthew 14:33', 'worshipped him'],
    ['Revelation 22:13', 'the first and the last'],
    ['John 20:28', 'My Lord and my God'],
    ['Luke 24:11', 'their words seemed to them as idle tales'],
  ],
});
