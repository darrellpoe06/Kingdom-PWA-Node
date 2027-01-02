// L697 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll697-he-that-justifieth-the-wicked-a-release-signed-for-the.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll697-he-that-justifieth-the-wicked-a-release-signed-for-the',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 697,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Proverbs 17:15', 'He that justifieth the wicked'],
    ['Deuteronomy 16:19', 'thou shalt not respect persons'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['Ecclesiastes 5:8', 'he that is higher than the highest regardeth'],
    ['1 Timothy 2:2', 'For kings, and for all that are in authority'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L697 — the standard for judges, the hearer who searches, and claims kept the speaker’s', () => {
  it('every band carries the standard, the search, and prayer for rulers', () => {
    for (const t of bands()) {
      expect(t).toContain('He that justifieth the wicked');
      expect(t).toContain('his neighbour cometh and searcheth him');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('names no official, no party and no speaker in our voice, and keeps the document the speaker’s', () => {
    expect(reader()).not.toMatch(/Trump|Blanche|Blanch|Oyer|Hoyer|Republican|Democrat/);
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/speaker’s report/);
    expect(lesson.lesson).toMatch(/does not rule on these men/);
  });

  it('gives the plain meaning of the legal terms in the adult lesson', () => {
    expect(lesson.lesson).toMatch(/release of claims, a paper that gives up the right to sue/);
    expect(lesson.lesson).toMatch(/unenforceable, meaning no court will make anyone keep it/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L441', 'L471', 'L515']) expect(lesson.lesson).toContain(id);
  });
});
