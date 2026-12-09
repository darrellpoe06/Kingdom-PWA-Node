// L380 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll380-whoso-findeth-a-wife-findeth-a-good-thing-letting-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll380-whoso-findeth-a-wife-findeth-a-good-thing-letting-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 380,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 18:22', 'findeth a good thing'],
    ['Proverbs 1:10', 'consent thou not'],
    ['Proverbs 4:15', 'turn from it, and pass away'],
    ['Ezekiel 18:14', 'doeth not such like'],
    ['Deuteronomy 6:7', 'teach them diligently unto thy children'],
    ['2 Corinthians 5:17', 'old things are passed away'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});
