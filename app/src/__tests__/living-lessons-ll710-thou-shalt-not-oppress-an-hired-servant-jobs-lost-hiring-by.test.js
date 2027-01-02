// L710 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll710-thou-shalt-not-oppress-an-hired-servant-jobs-lost-hiring-by.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll710-thou-shalt-not-oppress-an-hired-servant-jobs-lost-hiring-by',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 710,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Deuteronomy 24:14', 'Thou shalt not oppress an hired servant'],
    ['Acts 10:34', 'God is no respecter of persons'],
    ['James 2:9', 'But if ye have respect to persons, ye commit sin'],
    ['Matthew 6:33', 'But seek ye first the kingdom of God'],
    ['2 Thessalonians 3:12', 'that with quietness they work, and eat their own bread'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L710 — the hired servant, no respect of persons in every direction, and the work He still gives', () => {
  it('every band carries the worker protected, respect of persons named sin, and quiet work', () => {
    for (const t of bands()) {
      expect(t).toContain('Thou shalt not oppress an hired servant');
      expect(t).toContain('But if ye have respect to persons, ye commit sin');
      expect(t).toContain('that with quietness they work, and eat their own bread');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('names no party or official as His judgment and keeps the figures the speaker’s', () => {
    expect(reader()).not.toMatch(/Trump|Republican|Democrat|LBJ/);
    expect(lesson.lesson).toMatch(/names no party and no official as His judgment/);
    expect(lesson.lesson).toMatch(/speaker’s report/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L454', 'L502', 'L542']) expect(lesson.lesson).toContain(id);
  });
});
