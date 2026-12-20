// L506 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll506-one-manner-of-law-the-word-person-in-the-fourteenth.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll506-one-manner-of-law-the-word-person-in-the-fourteenth',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 506,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Leviticus 24:22', 'Ye shall have one manner of law'],
    ['Hosea 4:6', 'My people are destroyed for lack of knowledge'],
    ['Deuteronomy 15:13', 'thou shalt not let him go away empty'],
    ['Proverbs 4:13', 'Take fast hold of instruction'],
    ['Nehemiah 4:6', 'for the people had a mind to work'],
    ['Acts 10:34', 'God is no respecter of persons'],
  ],
});
