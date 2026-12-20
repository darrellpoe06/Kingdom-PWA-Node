// L507 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll507-she-judged-israel-at-that-time-women-who-lead-the-multitude.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll507-she-judged-israel-at-that-time-women-who-lead-the-multitude',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 507,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Judges 4:4', 'she judged Israel at that time'],
    ['Proverbs 11:14', 'in the multitude of counsellors there is safety'],
    ['Esther 4:14', 'for such a time as this'],
    ['Proverbs 27:6', 'Faithful are the wounds of a friend'],
    ['Proverbs 26:20', 'where there is no talebearer, the strife ceaseth'],
    ['Philippians 4:4', 'Rejoice in the Lord alway'],
  ],
});
