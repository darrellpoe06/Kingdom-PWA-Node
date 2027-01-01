// L685 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED } from '../lib/living-lessons/ll685-we-made-it-through-why-there-is-pain-and-the-day-he-ends-it.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll685-we-made-it-through-why-there-is-pain-and-the-day-he-ends-it',
  lesson,
  ORDER,
  ADDED,
  order: 685,
  added: '2026-12-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 8:28', 'all things work together for good to them that love God'],
    ['Revelation 21:4', 'neither shall there be any more pain'],
    ['John 16:33', 'be of good cheer; I have overcome the world'],
    ['Psalms 34:18', 'The LORD is nigh unto them that are of a broken heart'],
    ['2 Corinthians 1:4', 'that we may be able to comfort them which are in any trouble'],
    ['Genesis 1:31', 'it was very good'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L685 — what a hurting child has to hear', () => {
  it('says at every level that harm by a person is wrong and is to be told', () => {
    for (const text of [lesson.lesson, ...Object.values(lesson.levels)]) expect(text).toMatch(/\b[Tt]ell (a|an|someone|your|another)\b[^.]{0,60}/);
    expect(lesson.levels.child).toMatch(/It is not your fault/);
    expect(lesson.levels.child).toMatch(/Keep telling until you are safe/);
  });
  it('never says that pain is His punishment of the one who hurts, or that every thing is good', () => {
    expect(JSON.stringify(lesson)).not.toMatch(/you deserve|Yahweh is punishing/i);
    expect(lesson.levels.child).toMatch(/It does not say that every thing is good/);
  });
});
