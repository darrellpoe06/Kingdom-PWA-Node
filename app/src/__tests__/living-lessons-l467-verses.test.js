// L467 — REBUILT IN PLACE 2026-12-22 (DR-2182, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson repeated itself and taught Leviticus 19:23 (the fruit trees of the land) for a claim
// about slavery it does not make; the rebuild teaches manstealing, Joseph sold and forgiving.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll467-the-transatlantic-slave-trade-and-yahwehs-word.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll467-the-transatlantic-slave-trade-and-yahwehs-word',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 467,
  added: '2026-12-17',
  spine: [
    ['Exodus 21:16', 'he that stealeth a man, and selleth him'],
    ['Genesis 37:28', 'sold Joseph to the Ishmeelites for twenty pieces of silver'],
    ['Genesis 50:20', 'ye thought evil against me; but God meant it unto good'],
    ['Luke 17:3', 'If thy brother trespass against thee, rebuke him; and if he repent, forgive him'],
    ['Exodus 3:7', 'I have surely seen the affliction of my people'],
  ],
});
