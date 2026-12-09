// L386 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll386-not-after-the-tradition-of-men-the-seven-noahide-laws-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll386-not-after-the-tradition-of-men-the-seven-noahide-laws-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 386,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Genesis 9:13', 'I do set my bow in the cloud'],
    ['Mark 7:8', 'ye hold the tradition of men'],
    ['Colossians 2:8', 'after the tradition of men'],
    ['1 Timothy 2:5', 'one mediator between God and men'],
    ['Acts 5:29', 'We ought to obey God rather than men'],
    ['Romans 10:1', 'prayer to God for Israel is, that they might be saved'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
  ],
});
