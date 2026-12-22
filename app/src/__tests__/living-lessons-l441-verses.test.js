// L441 — REBUILT IN PLACE 2026-12-22 (DR-2157, under DR-2084): the shared Living Lesson
// gate (helpers/living-lesson-gate.js, DR-1477) on its kept number and day. The house-built
// lesson quoted a verse three times in one field and said a sentence twice; the rebuild weighs
// one senator's speech by what the Word asks of every witness and every ruler.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll441-truth-and-integrity-in-leadership-applying-biblical-principles.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll441-truth-and-integrity-in-leadership-applying-biblical-principles',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 441,
  added: '2026-12-16',
  spine: [
    ['Deuteronomy 19:15', 'at the mouth of two witnesses, or at the mouth of three witnesses, shall the matter be established'],
    ['Exodus 23:1', 'Thou shalt not raise a false report'],
    ['Leviticus 19:15', 'thou shalt not respect the person of the poor, nor honor the person of the mighty'],
    ['2 Samuel 23:3', 'He that ruleth over men must be just'],
    ['Matthew 18:6', 'whoso shall offend one of these little ones'],
  ],
});
