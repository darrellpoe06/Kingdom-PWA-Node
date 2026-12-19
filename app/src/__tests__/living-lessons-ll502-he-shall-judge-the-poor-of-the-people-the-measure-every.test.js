// L502 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll502-he-shall-judge-the-poor-of-the-people-the-measure-every.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll502-he-shall-judge-the-poor-of-the-people-the-measure-every',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 502,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 72:4', 'He shall judge the poor of the people'],
    ['2 Chronicles 7:14', 'heal their land'],
    ['Leviticus 19:34', 'thou shalt love him as thyself'],
    ['1 Timothy 2:2', 'For kings, and for all that are in authority'],
    ['James 1:19', 'let every man be swift to hear'],
    ['Daniel 2:21', 'he removeth kings, and setteth up kings'],
  ],
});
