// L500 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll500-if-ye-bite-and-devour-one-another-a-death-mourned-not-used.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll500-if-ye-bite-and-devour-one-another-a-death-mourned-not-used',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 500,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Galatians 5:15', 'if ye bite and devour one another'],
    ['Proverbs 24:17', 'Rejoice not when thine enemy falleth'],
    ['Romans 12:15', 'weep with them that weep'],
    ['Deuteronomy 24:16', 'every man shall be put to death for his own sin'],
    ['Ecclesiastes 4:12', 'a threefold cord is not quickly broken'],
    ['Amos 1:9', 'remembered not the brotherly covenant'],
  ],
});
