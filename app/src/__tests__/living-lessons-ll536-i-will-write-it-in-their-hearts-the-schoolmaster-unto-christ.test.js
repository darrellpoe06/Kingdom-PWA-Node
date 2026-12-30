// L536 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll536-i-will-write-it-in-their-hearts-the-schoolmaster-unto-christ.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll536-i-will-write-it-in-their-hearts-the-schoolmaster-unto-christ',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 536,
  added: '2026-12-22',
  spine: [
    ['Jeremiah 31:33', 'I will put my law in their inward parts, and write it in their hearts'],
    ['Galatians 3:24', 'the law was our schoolmaster to bring us unto Christ'],
    ['Romans 3:31', 'yea, we establish the law'],
    ['Romans 13:10', 'love is the fulfilling of the law'],
    ['Galatians 5:18', 'if ye be led of the Spirit, ye are not under the law'],
  ],
});
