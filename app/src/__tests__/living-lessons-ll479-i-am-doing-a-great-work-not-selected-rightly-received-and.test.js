// L479 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll479-i-am-doing-a-great-work-not-selected-rightly-received-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll479-i-am-doing-a-great-work-not-selected-rightly-received-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 479,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Nehemiah 6:3', 'I am doing a great work, so that I cannot come down'],
    ['Psalms 75:7', 'he putteth down one, and setteth up another'],
    ['Revelation 2:19', 'I know thy works'],
    ['James 1:19', 'slow to wrath'],
    ['Habakkuk 2:2', 'make it plain'],
    ['Romans 12:15', 'Rejoice with them that do rejoice'],
  ],
});
