// L402 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll402-i-was-sick-and-ye-visited-me-hoffmans-numbers-health-care.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll402-i-was-sick-and-ye-visited-me-hoffmans-numbers-health-care',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 402,
  added: '2026-12-15',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 25:36', 'I was sick, and ye visited me'],
    ['Luke 10:34', 'took care of him'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Proverbs 24:11', 'deliver them that are drawn unto death'],
    ['Proverbs 18:17', 'He that is first in his own cause seemeth just'],
    ['Proverbs 11:1', 'A false balance is abomination to the LORD'],
  ],
});
