// L520 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll520-the-comforter-which-is-the-holy-ghost-a-bishops-claims-about.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll520-the-comforter-which-is-the-holy-ghost-a-bishops-claims-about',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 520,
  added: '2026-12-20',
  spine: [
    ['John 14:26', 'But the Comforter, which is the Holy Ghost'],
    ['Mark 3:29', 'he that shall blaspheme against the Holy Ghost hath never forgiveness'],
    ['Acts 8:20', 'Thy money perish with thee'],
    ['Matthew 1:21', 'thou shalt call his name JESUS'],
    ['Acts 4:12', 'there is none other name under heaven given among men'],
    ['Numbers 6:24', 'The LORD bless thee, and keep thee'],
    ['2 Timothy 2:24', 'the servant of the Lord must not strive'],
  ],
});
