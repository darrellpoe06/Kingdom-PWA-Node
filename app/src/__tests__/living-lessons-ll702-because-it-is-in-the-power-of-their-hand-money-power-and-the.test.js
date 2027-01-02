// L702 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll702-because-it-is-in-the-power-of-their-hand-money-power-and-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll702-because-it-is-in-the-power-of-their-hand-money-power-and-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 702,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Micah 2:1', 'because it is in the power of their hand'],
    ['Exodus 20:17', 'Thou shalt not covet thy neighbour’s house'],
    ['Mark 10:43', 'But so shall it not be among you'],
    ['Matthew 16:26', 'what is a man profited, if he shall gain the whole world, and lose his own soul?'],
    ['Proverbs 16:8', 'Better is a little with righteousness than great revenues without right'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L702 — the scheme named, coveting its root, and power spent serving', () => {
  it('every band names the scheme, the root and Jesus’ reversal of power', () => {
    for (const t of bands()) {
      expect(t).toContain('because it is in the power of their hand');
      expect(t).toContain('Thou shalt not covet thy neighbour’s house');
      expect(t).toContain('But so shall it not be among you');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('teaches the scene as fiction and does not name it', () => {
    expect(lesson.stories.map((s) => s.body).join(' ')).toMatch(/openly made-up story, told in a film/);
    expect(reader()).not.toMatch(/Billions|Axelrod|Klimt/);
  });

  it('states the disclosure rule as the reference article gives it', () => {
    expect(lesson.lesson).toMatch(/more than five percent of a company’s stock, with an aim to influence it/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L316', 'L462']) expect(lesson.lesson).toContain(id);
  });
});
