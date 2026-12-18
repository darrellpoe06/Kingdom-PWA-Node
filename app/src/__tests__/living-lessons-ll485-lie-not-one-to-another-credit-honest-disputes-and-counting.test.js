// L485 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll485-lie-not-one-to-another-credit-honest-disputes-and-counting.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll485-lie-not-one-to-another-credit-honest-disputes-and-counting',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 485,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Leviticus 19:11', 'Ye shall not steal, neither deal falsely, neither lie one to another'],
    ['Exodus 20:16', 'Thou shalt not bear false witness against thy neighbour'],
    ['Romans 13:8', 'Owe no man any thing, but to love one another'],
    ['Luke 14:28', 'counteth the cost'],
    ['Proverbs 13:11', 'he that gathereth by labour shall increase'],
    ['Proverbs 14:15', 'The simple believeth every word'],
    ['Proverbs 22:1', 'A good name is rather to be chosen than great riches'],
  ],
});
