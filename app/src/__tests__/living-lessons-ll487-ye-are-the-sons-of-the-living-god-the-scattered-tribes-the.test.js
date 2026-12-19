// L487 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll487-ye-are-the-sons-of-the-living-god-the-scattered-tribes-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll487-ye-are-the-sons-of-the-living-god-the-scattered-tribes-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 487,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Hosea 1:10', 'Ye are the sons of the living God'],
    ['2 Kings 17:6', 'carried Israel away into Assyria'],
    ['Nehemiah 8:8', 'gave the sense, and caused them to understand the reading'],
    ['Galatians 3:29', 'And if ye be Christ’s, then are ye Abraham’s seed'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
  ],
});
