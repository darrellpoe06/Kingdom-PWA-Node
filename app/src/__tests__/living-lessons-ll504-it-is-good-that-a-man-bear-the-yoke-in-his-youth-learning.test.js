// L504 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll504-it-is-good-that-a-man-bear-the-yoke-in-his-youth-learning.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll504-it-is-good-that-a-man-bear-the-yoke-in-his-youth-learning',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 504,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Lamentations 3:27', 'It is good for a man that he bear the yoke in his youth'],
    ['Proverbs 13:20', 'He that walketh with wise men shall be wise'],
    ['1 Timothy 6:10', 'the love of money is the root of all evil'],
    ['Proverbs 22:29', 'Seest thou a man diligent in his business'],
    ['Matthew 5:37', 'let your communication be, Yea, yea; Nay, nay'],
    ['Mark 2:27', 'The sabbath was made for man'],
  ],
});
