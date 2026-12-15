// L405 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll405-weighed-in-the-balances-the-bar-exam-scores-and-the-judges.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll405-weighed-in-the-balances-the-bar-exam-scores-and-the-judges',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 405,
  added: '2026-12-15',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Daniel 5:27', 'weighed in the balances'],
    ['Leviticus 19:36', 'Just balances, just weights'],
    ['Proverbs 17:15', 'He that justifieth the wicked, and he that condemneth the just'],
    ['1 Samuel 8:3', 'perverted judgment'],
    ['Deuteronomy 19:15', 'at the mouth of two witnesses'],
    ['Proverbs 24:16', 'a just man falleth seven times, and riseth up again'],
  ],
});
