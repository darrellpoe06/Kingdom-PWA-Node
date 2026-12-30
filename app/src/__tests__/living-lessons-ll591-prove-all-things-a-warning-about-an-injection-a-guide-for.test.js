// L591 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll591-prove-all-things-a-warning-about-an-injection-a-guide-for.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll591-prove-all-things-a-warning-about-an-injection-a-guide-for',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 591,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Thessalonians 5:21', 'Prove all things; hold fast that which is good'],
    ['Proverbs 14:15', 'The simple believeth every word: but the prudent man looketh well to his going'],
    ['Proverbs 18:17', 'He that is first in his own cause seemeth just'],
    ['Matthew 10:16', 'be ye therefore wise as serpents, and harmless as doves'],
    ['1 Corinthians 6:19', 'your body is the temple of the Holy Ghost'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L591 — DR-0100 tiers kept: claims not relayed as fact, the sale stated plainly, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any person/);
    }
  });
  it('no company or speaker is named, the claims are marked theirs, and the guide sale is stated plainly', () => {
    expect(reader()).not.toMatch(/Yeadon|Pfizer|Moderna|BioNTech|Costa Rica|Tom and Lauren/);
    expect(lesson.lesson).toMatch(/not relayed here as fact/);
    expect(lesson.lesson).toMatch(/The warning and the sale come together/);
    expect(lesson.lesson).toMatch(/settles no medical question/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
