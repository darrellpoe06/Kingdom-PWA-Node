// L407 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll407-they-shall-still-bring-forth-fruit-in-old-age-five-part-time.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll407-they-shall-still-bring-forth-fruit-in-old-age-five-part-time',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 407,
  added: '2026-12-15',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Psalms 92:14', 'They shall still bring forth fruit in old age'],
    ['Leviticus 19:32', 'Thou shalt rise up before the hoary head'],
    ['James 2:1', 'with respect of persons'],
    ['Ruth 4:11', 'We are witnesses'],
    ['Matthew 7:7', 'knock, and it shall be opened unto you'],
    ['Isaiah 46:4', 'even to hoar hairs will I carry you'],
  ],
});
