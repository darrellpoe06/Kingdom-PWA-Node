// L351 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 351,
  added: '2026-11-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['3 John 1:2', 'even as thy soul prospereth'],
    ['Matthew 6:33', 'seek ye first the kingdom of God'],
    ['Deuteronomy 8:18', 'giveth thee power to get wealth'],
    ['Luke 16:10', 'faithful in that which is least'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
    ['Proverbs 13:22', 'leaveth an inheritance to his children’s children'],
  ],
});
