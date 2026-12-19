// L499 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll499-precept-upon-precept-the-verse-read-in-its-chapter-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll499-precept-upon-precept-the-verse-read-in-its-chapter-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 499,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Isaiah 28:10', 'precept must be upon precept'],
    ['Isaiah 28:13', 'that they might go, and fall backward'],
    ['Isaiah 28:16', 'a precious corner stone, a sure foundation'],
    ['1 Corinthians 2:13', 'comparing spiritual things with spiritual'],
    ['Acts 17:11', 'searched the scriptures daily, whether those things were so'],
    ['Mark 7:13', 'Making the word of God of none effect through your tradition'],
  ],
});
