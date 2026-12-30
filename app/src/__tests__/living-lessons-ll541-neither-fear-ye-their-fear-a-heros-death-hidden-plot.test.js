// L541 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll541-neither-fear-ye-their-fear-a-heros-death-hidden-plot.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll541-neither-fear-ye-their-fear-a-heros-death-hidden-plot',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 541,
  added: '2026-12-22',
  spine: [
    ['Isaiah 8:12', 'Say ye not, A confederacy, to all them to whom this people shall say, A confederacy; neither fear ye their fear'],
    ['Isaiah 8:13', 'Sanctify the LORD of hosts himself; and let him be your fear'],
    ['Matthew 10:28', 'fear not them which kill the body'],
    ['Matthew 7:20', 'by their fruits ye shall know them'],
    ['Deuteronomy 19:15', 'at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established'],
  ],
});
