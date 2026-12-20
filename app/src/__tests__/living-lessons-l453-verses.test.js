// L453 — REBUILT IN PLACE 2026-12-19 (DR-2089, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted one verse sixteen times in one field; the rebuild quotes no verse more than
// twice in any field (a-lesson-does-not-repeat-itself.test.js), and this pins its spine.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll453-the-exclusivity-of-salvation-understanding-jesus-as-the-only-way.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll453-the-exclusivity-of-salvation-understanding-jesus-as-the-only-way',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 453,
  added: '2026-12-16',
  spine: [
    ['John 14:6', 'I am the way, the truth, and the life'],
    ['Acts 4:12', 'there is none other name under heaven'],
    ['1 Timothy 2:4', 'will have all men to be saved'],
    ['Matthew 25:35', 'I was a stranger, and ye took me in'],
    ['Ephesians 4:15', 'speaking the truth in love'],
    ['1 Peter 2:17', 'Honour the king'],
  ],
});
