// L396 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll396-the-ear-trieth-words-the-speaker-who-was-uninvited.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll396-the-ear-trieth-words-the-speaker-who-was-uninvited',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 396,
  added: '2026-12-09',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Job 34:3', 'the ear trieth words'],
    ['Proverbs 18:13', 'He that answereth a matter before he heareth it'],
    ['Acts 17:11', 'searched the scriptures daily'],
    ['2 Timothy 4:3', 'having itching ears'],
    ['Ephesians 4:15', 'speaking the truth in love'],
    ['Romans 12:15', 'weep with them that weep'],
    ['Luke 17:3', 'if he repent, forgive him'],
    ['Revelation 7:9', 'of all nations, and kindreds, and people, and tongues'],
  ],
});
