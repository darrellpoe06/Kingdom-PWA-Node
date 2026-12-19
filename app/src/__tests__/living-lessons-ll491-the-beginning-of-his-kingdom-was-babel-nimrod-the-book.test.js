// L491 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll491-the-beginning-of-his-kingdom-was-babel-nimrod-the-book.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll491-the-beginning-of-his-kingdom-was-babel-nimrod-the-book',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 491,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 10:9', 'a mighty hunter before the LORD'],
    ['Genesis 11:4', 'make us a name'],
    ['Proverbs 16:18', 'Pride goeth before destruction'],
    ['Proverbs 30:6', 'Add thou not unto his words'],
    ['Genesis 12:1', 'Get thee out of thy country'],
    ['Psalms 115:4', 'Their idols are silver and gold, the work of men’s hands'],
  ],
});
