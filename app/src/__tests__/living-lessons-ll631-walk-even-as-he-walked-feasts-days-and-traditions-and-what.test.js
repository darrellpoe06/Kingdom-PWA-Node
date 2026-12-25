// L631 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll631-walk-even-as-he-walked-feasts-days-and-traditions-and-what.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll631-walk-even-as-he-walked-feasts-days-and-traditions-and-what',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 631,
  added: '2026-12-25',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['1 John 2:6', 'ought himself also so to walk, even as he walked'],
    ['Deuteronomy 12:32', 'thou shalt not add thereto, nor diminish from it'],
    ['Romans 14:5', 'Let every man be fully persuaded in his own mind.'],
    ['Colossians 2:17', 'Which are a shadow of things to come; but the body is of Christ.'],
    ['John 14:15', 'If ye love me, keep my commandments.'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L631 — each passage in its setting, the days he did not weigh, why He allows it in every band', () => {
  it('every band is weighed by the Word and answers why He allows it', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });
  it('the pagan history stays his, Romans 14 and Colossians 2 are read, and the complexion remark is left out', () => {
    expect(reader()).not.toMatch(/complexion|Enoch/i);
    expect(lesson.lesson).toMatch(/THE DAYS HE DID NOT WEIGH/);
    expect(lesson.lesson).toMatch(/is their claim and is not taught here/);
    expect(lesson.lesson).toMatch(/THE NUMBERS TESTED/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-25/);
  });
});

