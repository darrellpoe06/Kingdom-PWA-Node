// L366 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Below: Joshua 22 is taught nowhere else in the catalog
// (measured 2026-12-01), so this lesson owns the altar of witness.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll366-an-altar-of-witness-why-institutions-lose-trust-and-how-it.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll366-an-altar-of-witness-why-institutions-lose-trust-and-how-it',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 366,
  added: '2026-12-01',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Joshua 22:10', 'a great altar to see to'],
    ['Joshua 22:12', 'to go up to war against them'],
    ['Joshua 22:24', 'for fear of this thing'],
    ['Joshua 22:27', 'that it may be a witness between us'],
    ['Proverbs 18:13', 'He that answereth a matter before he heareth it'],
    ['Acts 15:28', 'it seemed good to the Holy Ghost, and to us'],
  ],
});

import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('L366 — what is particular to this lesson', () => {
  it('the trust item is told as reported, never as a quotation, and the digest’s other stories are left to their own lessons', () => {
    const all = JSON.stringify(lesson);
    expect(all).toMatch(/Only (that|the) summary was read/);
    expect(all).not.toMatch(/streaming|football|deferred maintenance/i);
  });
  it('no other Living Lesson file teaches Joshua 22 (one teaching, one lesson, DR-0610)', () => {
    const dir = join(__dirname, '..', 'lib', 'living-lessons');
    const others = readdirSync(dir).filter((f) => f.startsWith('ll') && !f.startsWith('ll366-'));
    const hits = others.filter((f) => /\(Joshua 22:/.test(readFileSync(join(dir, f), 'utf8')));
    expect(hits).toEqual([]);
  });
});
