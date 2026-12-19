// L490 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll490-treasure-in-the-dwelling-of-the-wise-the-five-thousand.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll490-treasure-in-the-dwelling-of-the-wise-the-five-thousand',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 490,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 21:20', 'There is treasure to be desired and oil in the dwelling of the wise'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
    ['Luke 14:28', 'counteth the cost'],
    ['Proverbs 11:1', 'A false balance is abomination to the LORD: but a just weight is his delight'],
    ['Luke 16:10', 'He that is faithful in that which is least is faithful also in much'],
    ['Hebrews 13:5', 'be content with such things as ye have'],
  ],
});
