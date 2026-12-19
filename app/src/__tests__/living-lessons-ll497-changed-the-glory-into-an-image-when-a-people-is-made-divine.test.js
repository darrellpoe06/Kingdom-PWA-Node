// L497 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll497-changed-the-glory-into-an-image-when-a-people-is-made-divine.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll497-changed-the-glory-into-an-image-when-a-people-is-made-divine',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 497,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 1:23', 'changed the glory of the uncorruptible God into an image made like to corruptible man'],
    ['Acts 17:29', 'we ought not to think that the Godhead is like unto gold, or silver, or stone, graven by art'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Acts 14:15', 'We also are men of like passions with you'],
    ['Amos 9:7', 'Are ye not as children of the Ethiopians unto me'],
    ['Romans 12:21', 'overcome evil with good'],
  ],
});
