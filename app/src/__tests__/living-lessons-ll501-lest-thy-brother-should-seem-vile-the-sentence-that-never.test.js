// L501 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll501-lest-thy-brother-should-seem-vile-the-sentence-that-never.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll501-lest-thy-brother-should-seem-vile-the-sentence-that-never',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 501,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Deuteronomy 25:3', 'thy brother should seem vile unto thee'],
    ['Hebrews 13:3', 'Remember them that are in bonds, as bound with them'],
    ['Matthew 25:36', 'I was in prison, and ye came unto me'],
    ['Ezekiel 18:22', 'they shall not be mentioned unto him'],
    ['Romans 3:23', 'For all have sinned'],
    ['Micah 6:8', 'to do justly, and to love mercy, and to walk humbly'],
  ],
});
