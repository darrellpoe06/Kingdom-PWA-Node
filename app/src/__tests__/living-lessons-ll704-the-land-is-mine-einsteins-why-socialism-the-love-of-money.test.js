// L704 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll704-the-land-is-mine-einsteins-why-socialism-the-love-of-money.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll704-the-land-is-mine-einsteins-why-socialism-the-love-of-money',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 704,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 Timothy 6:10', 'For the love of money is the root of all evil'],
    ['Leviticus 25:23', 'for the land is mine'],
    ['Exodus 20:15', 'Thou shalt not steal.'],
    ['Deuteronomy 15:11', 'Thou shalt open thine hand wide unto thy brother'],
    ['James 5:4', 'kept back by fraud, crieth'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L704 — the love of money, the owner of the land, and the open hand', () => {
  it('every band names the root, the owner, the commandment and the unpaid wage', () => {
    for (const t of bands()) {
      expect(t).toContain('For the love of money is the root of all evil');
      expect(t).toContain('for the land is mine');
      expect(t).toContain('kept back by fraud, crieth');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('weighs neither system as His kingdom and keeps the FBI details the speaker’s', () => {
    expect(lesson.lesson).toMatch(/Neither system is His kingdom/);
    expect(lesson.lesson).toMatch(/The FBI details are the speaker’s report/);
    expect(reader()).not.toMatch(/Substack|premium member/i);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L589', 'L454', 'L339']) expect(lesson.lesson).toContain(id);
  });
});
