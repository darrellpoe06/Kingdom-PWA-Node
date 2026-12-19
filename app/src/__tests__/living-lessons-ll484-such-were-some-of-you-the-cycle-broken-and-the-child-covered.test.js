// L484 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll484-such-were-some-of-you-the-cycle-broken-and-the-child-covered.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll484-such-were-some-of-you-the-cycle-broken-and-the-child-covered',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 484,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Corinthians 6:11', 'but ye are washed'],
    ['2 Corinthians 5:17', 'if any man be in Christ, he is a new creature'],
    ['Psalms 34:18', 'The LORD is nigh unto them that are of a broken heart'],
    ['Proverbs 22:6', 'Train up a child in the way he should go'],
    ['Psalms 23:1', 'The LORD is my shepherd; I shall not want'],
    ['1 Corinthians 13:4', 'Charity suffereth long, and is kind'],
  ],
});
