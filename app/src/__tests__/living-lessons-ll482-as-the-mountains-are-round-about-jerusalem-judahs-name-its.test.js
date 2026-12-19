// L482 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll482-as-the-mountains-are-round-about-jerusalem-judahs-name-its.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll482-as-the-mountains-are-round-about-jerusalem-judahs-name-its',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 482,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 125:2', 'As the mountains are round about Jerusalem'],
    ['Genesis 29:35', 'Now will I praise the LORD: therefore she called his name Judah'],
    ['Genesis 15:18', 'from the river of Egypt unto the great river, the river Euphrates'],
    ['1 Kings 14:25', 'came up against Jerusalem'],
    ['1 Samuel 16:12', 'Now he was ruddy'],
    ['Psalms 68:31', 'Ethiopia shall soon stretch out her hands unto God'],
    ['Revelation 5:5', 'the Lion of the tribe of Juda'],
  ],
});
