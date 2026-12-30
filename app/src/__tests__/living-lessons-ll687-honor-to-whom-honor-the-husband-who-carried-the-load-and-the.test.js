// L687 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll687-honor-to-whom-honor-the-husband-who-carried-the-load-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll687-honor-to-whom-honor-the-husband-who-carried-the-load-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 687,
  added: '2026-12-30',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Romans 13:7', 'honour to whom honour'],
    ['Galatians 6:2', 'Bear ye one another’s burdens'],
    ['Mark 10:9', 'What therefore God hath joined together, let not man put asunder'],
    ['Proverbs 26:20', 'where there is no talebearer, the strife ceaseth'],
    ['Proverbs 15:1', 'A soft answer turneth away wrath'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L687 — honor to the one who carried the load, what He joined, the talebearer, judge not, and the soft answer', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('no comment is repeated, no verdict is given on the marriage, no third party is named, the host gets no pronoun, and the siblings are named', () => {
    expect(reader()).not.toMatch(/https?:\/\//);
    expect(reader()).not.toMatch(/Wendy|Williams|Patreon|send his|unretire|sneaky|leech/i);
    expect(lesson.lesson).toMatch(/We do not know this marriage from the inside, and this lesson does not rule on it/);
    expect(reader()).not.toMatch(/\bRiva\b[^.]{0,12}\b(she|he)\b/);
    for (const n of ['L443', 'L576']) expect(lesson.lesson).toContain(n);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-30/);
  });
});
