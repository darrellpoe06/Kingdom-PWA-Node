// L489 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll489-whose-hatred-is-covered-by-deceit-a-new-name-for-an-old-klan.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll489-whose-hatred-is-covered-by-deceit-a-new-name-for-an-old-klan',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 489,
  added: '2026-12-19',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 26:26', 'his wickedness shall be shewed before the whole congregation'],
    ['Proverbs 26:25', 'When he speaketh fair, believe him not'],
    ['Matthew 7:20', 'Wherefore by their fruits ye shall know them'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Romans 12:21', 'Be not overcome of evil, but overcome evil with good'],
    ['Exodus 23:1', 'Thou shalt not raise a false report'],
  ],
});
