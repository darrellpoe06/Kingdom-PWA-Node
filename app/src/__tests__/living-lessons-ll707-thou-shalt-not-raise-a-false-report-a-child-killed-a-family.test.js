// L707 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll707-thou-shalt-not-raise-a-false-report-a-child-killed-a-family.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll707-thou-shalt-not-raise-a-false-report-a-child-killed-a-family',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 707,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Exodus 23:1', 'Thou shalt not raise a false report'],
    ['Deuteronomy 24:16', 'every man shall be put to death for his own sin'],
    ['James 2:9', 'But if ye have respect to persons, ye commit sin'],
    ['Proverbs 18:17', 'his neighbour cometh and searcheth him'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L707 — no false report, each soul for its own deeds, and one scale in every direction', () => {
  it('every band carries the law of reports, each for his own sin, and respect of persons named as sin', () => {
    for (const t of bands()) {
      expect(t).toContain('Thou shalt not raise a false report');
      expect(t).toContain('every man shall be put to death for his own sin');
      expect(t).toContain('But if ye have respect to persons, ye commit sin');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('applies the measure in every direction and keeps the studies the speaker’s', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/forbids judging white people as one mind/);
    expect(lesson.lesson).toMatch(/speaker’s report/);
    expect(lesson.lesson).toMatch(/November 22, 2014/);
  });

  it('describes no killer’s crimes', () => {
    expect(reader()).not.toMatch(/Bundy|soup|bury bodies|shoots up/i);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L397', 'L542']) expect(lesson.lesson).toContain(id);
  });
});
