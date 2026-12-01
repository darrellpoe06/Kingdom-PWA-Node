// L350 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll350-greater-within-than-around-the-treasure-in-earthen-vessels.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll350-greater-within-than-around-the-treasure-in-earthen-vessels',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 350,
  added: '2026-11-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['2 Corinthians 4:7', 'we have this treasure in earthen vessels'],
    ['1 John 4:4', 'greater is he that is in you, than he that is in the world'],
    ['2 Corinthians 4:6', 'hath shined in our hearts'],
    ['2 Corinthians 4:8', 'troubled on every side, yet not distressed'],
    ['2 Corinthians 4:9', 'cast down, but not destroyed'],
    ['Proverbs 24:16', 'just man falleth seven times, and riseth up again'],
    ['2 Corinthians 11:25', 'thrice I suffered shipwreck'],
  ],
});
