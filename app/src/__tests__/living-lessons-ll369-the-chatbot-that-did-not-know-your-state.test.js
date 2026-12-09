// L369 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll369-the-chatbot-that-did-not-know-your-state.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll369-the-chatbot-that-did-not-know-your-state',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 369,
  added: '2026-12-07',
  // The lesson carries 55 referenced quotations (fill-verses filled 55); the floor is
  // that measured count, so an emptied sweep still fails (as L357/L358 set theirs).
  minQuoted: 55,
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 14:15', 'The simple believeth every word'],
    ['Proverbs 27:10', 'better is a neighbour that is near than a brother far off'],
    ['Proverbs 27:23', 'know the state of thy flocks'],
    ['1 Thessalonians 5:21', 'Prove all things'],
    ['Proverbs 15:22', 'in the multitude of counsellors they are established'],
  ],
});
