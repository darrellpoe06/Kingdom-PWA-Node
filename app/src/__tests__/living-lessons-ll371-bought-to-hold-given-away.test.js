// L371 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll371-bought-to-hold-given-away.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll371-bought-to-hold-given-away',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 371,
  added: '2026-12-08',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 13:11', 'he that gathereth by labour shall increase'],
    ['Proverbs 28:20', 'he that maketh haste to be rich shall not be innocent'],
    ['Luke 12:20', 'then whose shall those things be, which thou hast provided?'],
    ['1 Timothy 6:17', 'nor trust in uncertain riches'],
    ['1 Timothy 6:18', 'ready to distribute, willing to communicate'],
    ['Matthew 6:21', 'For where your treasure is, there will your heart be also.'],
  ],
});
