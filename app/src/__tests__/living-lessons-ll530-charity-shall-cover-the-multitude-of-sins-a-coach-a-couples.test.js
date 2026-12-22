// L530 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll530-charity-shall-cover-the-multitude-of-sins-a-coach-a-couples.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll530-charity-shall-cover-the-multitude-of-sins-a-coach-a-couples',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 530,
  added: '2026-12-22',
  spine: [
    ['1 Peter 4:8', 'charity shall cover the multitude of sins'],
    ['Proverbs 31:11', 'The heart of her husband doth safely trust in her'],
    ['Proverbs 19:11', 'it is his glory to pass over a transgression'],
    ['Colossians 3:13', 'Forbearing one another, and forgiving one another'],
    ['Proverbs 18:8', 'The words of a talebearer are as wounds'],
  ],
});
