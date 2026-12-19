// L481 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll481-ye-shall-know-them-by-their-fruits-auditing-the-source-code.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll481-ye-shall-know-them-by-their-fruits-auditing-the-source-code',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 481,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 7:16', 'Ye shall know them by their fruits'],
    ['Acts 17:11', 'searched the scriptures daily'],
    ['1 Thessalonians 5:21', 'Prove all things'],
    ['Ephesians 6:12', 'we wrestle not against flesh and blood'],
    ['Ephesians 4:15', 'speaking the truth in love'],
    ['2 Corinthians 13:5', 'Examine yourselves'],
    ['Genesis 3:1', 'Yea, hath God said'],
  ],
});
