// L480 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll480-righteousness-exalteth-a-nation-the-old-footage-the-builders.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll480-righteousness-exalteth-a-nation-the-old-footage-the-builders',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 480,
  added: '2026-12-18',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 14:34', 'Righteousness exalteth a nation'],
    ['Psalms 127:1', 'Except the LORD build the house, they labour in vain that build it'],
    ['Proverbs 20:7', 'his children are blessed after him'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['John 15:11', 'that my joy might remain in you'],
    ['Proverbs 22:1', 'A good name is rather to be chosen than great riches'],
  ],
});
