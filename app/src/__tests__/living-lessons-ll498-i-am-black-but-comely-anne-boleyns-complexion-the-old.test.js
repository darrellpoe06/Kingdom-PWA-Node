// L498 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll498-i-am-black-but-comely-anne-boleyns-complexion-the-old.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll498-i-am-black-but-comely-anne-boleyns-complexion-the-old',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 498,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Song of Solomon 1:5', 'I am black, but comely'],
    ['1 Samuel 16:7', 'man looketh on the outward appearance, but the LORD looketh on the heart'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
    ['Proverbs 30:6', 'Add thou not unto his words'],
    ['Matthew 5:36', 'thou canst not make one hair white or black'],
  ],
});
