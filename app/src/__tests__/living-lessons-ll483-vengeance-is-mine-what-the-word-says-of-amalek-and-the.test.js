// L483 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll483-vengeance-is-mine-what-the-word-says-of-amalek-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll483-vengeance-is-mine-what-the-word-says-of-amalek-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 483,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 12:19', 'Vengeance is mine; I will repay, saith the Lord'],
    ['Deuteronomy 25:17', 'Remember what Amalek did unto thee by the way'],
    ['1 Samuel 15:22', 'to obey is better than sacrifice'],
    ['Genesis 9:6', 'in the image of God made he man'],
    ['Luke 19:41', 'he beheld the city, and wept over it'],
    ['Matthew 5:9', 'Blessed are the peacemakers'],
    ['Psalms 122:6', 'Pray for the peace of Jerusalem'],
  ],
});
