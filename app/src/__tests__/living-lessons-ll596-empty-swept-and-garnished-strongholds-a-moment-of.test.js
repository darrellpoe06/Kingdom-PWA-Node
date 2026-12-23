// L596 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll596-empty-swept-and-garnished-strongholds-a-moment-of.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll596-empty-swept-and-garnished-strongholds-a-moment-of',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 596,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Matthew 12:44', 'he findeth it empty, swept, and garnished'],
    ['2 Corinthians 10:5', 'bringing into captivity every thought to the obedience of Christ'],
    ['John 8:31', 'If ye continue in my word, then are ye my disciples indeed'],
    ['John 8:32', 'And ye shall know the truth, and the truth shall make you free'],
    ['Romans 12:2', 'be ye transformed by the renewing of your mind'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L596 — spirits and strongholds taught together, the teacher credited, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man|Yahweh judge hearts/);
    }
  });
  it('the teacher is credited by name, the earlier lesson is named, and both spirits and thoughts are taught in every band', () => {
    for (const text of bands()) {
      expect(text).toMatch(/Bishop Demetrius Sinegal|Bishop Sinegal/);
      expect(text).toMatch(/spirit/i);
      expect(text).toMatch(/thought/i);
    }
    expect(lesson.lesson).toMatch(/L25 already teaches/);
    expect(reader()).not.toMatch(/\bDevil\b|\bSatan\b/);
  });
});

