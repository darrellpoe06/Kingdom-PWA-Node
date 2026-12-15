// L404 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll404-remove-not-the-ancient-landmark-tuscaloosa-the-black-warrior.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll404-remove-not-the-ancient-landmark-tuscaloosa-the-black-warrior',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 404,
  added: '2026-12-15',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 22:28', 'Remove not the ancient landmark'],
    ['Deuteronomy 19:14', 'which they of old time have set'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['Exodus 20:16', 'Thou shalt not bear false witness'],
    ['Psalms 16:6', 'I have a goodly heritage'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
  ],
});
