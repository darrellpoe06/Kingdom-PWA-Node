// L495 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll495-they-overcame-him-by-the-blood-of-the-lamb-the-birth-seen.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll495-they-overcame-him-by-the-blood-of-the-lamb-the-birth-seen',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 495,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Revelation 12:11', 'they overcame him by the blood of the Lamb'],
    ['Revelation 12:5', 'she brought forth a man child'],
    ['Revelation 12:9', 'that old serpent, called the devil'],
    ['Job 1:12', 'only upon himself put not forth thine hand'],
    ['James 1:22', 'be ye doers of the word, and not hearers only'],
  ],
});
