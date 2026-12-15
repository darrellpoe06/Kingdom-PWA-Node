// L397 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll397-the-truth-shall-make-you-free-a-feed-of-race-claims-tested.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll397-the-truth-shall-make-you-free-a-feed-of-race-claims-tested',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 397,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['John 8:32', 'the truth shall make you free'],
    ['Acts 17:26', 'made of one blood all nations of men'],
    ['Exodus 3:7', 'I have surely seen the affliction of my people'],
    ['Romans 10:12', 'there is no difference between the Jew and the Greek'],
    ['Revelation 1:14', 'white like wool, as white as snow'],
    ['1 John 4:20', 'hateth his brother, he is a liar'],
    ['Ephesians 6:12', 'we wrestle not against flesh and blood'],
    ['Revelation 5:9', 'out of every kindred, and tongue, and people, and nation'],
  ],
});
