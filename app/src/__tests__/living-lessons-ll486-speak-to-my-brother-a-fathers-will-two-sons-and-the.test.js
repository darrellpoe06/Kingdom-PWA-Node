// L486 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll486-speak-to-my-brother-a-fathers-will-two-sons-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll486-speak-to-my-brother-a-fathers-will-two-sons-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 486,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Luke 12:15', 'beware of covetousness'],
    ['Proverbs 13:22', 'A good man leaveth an inheritance to his children’s children'],
    ['Luke 15:31', 'Son, thou art ever with me, and all that I have is thine'],
    ['Exodus 20:12', 'Honour thy father and thy mother'],
    ['Psalms 133:1', 'how good and how pleasant it is for brethren to dwell together in unity'],
    ['Genesis 33:4', 'Esau ran to meet him, and embraced him'],
  ],
});
