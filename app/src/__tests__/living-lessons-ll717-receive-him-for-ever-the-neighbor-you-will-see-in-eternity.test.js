// L717: the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477), and below it what is particular to this lesson.
import { describe, expect, it } from 'vitest';
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll717-receive-him-for-ever-the-neighbor-you-will-see-in-eternity.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll717-receive-him-for-ever-the-neighbor-you-will-see-in-eternity',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 717,
  added: '2027-01-02',
  spine: [
    ['Philemon 1:15', 'receive him for ever'],
    ['Mark 12:31', 'Thou shalt love thy neighbour as thyself'],
    ['1 Thessalonians 4:17', 'together with them'],
    ['Romans 12:9', 'Let love be without dissimulation'],
    ['Proverbs 17:17', 'A friend loveth at all times'],
    ['1 John 3:18', 'in deed and in truth'],
    ['Matthew 5:24', 'first be reconciled to thy brother'],
    ['Revelation 7:9', 'of all nations'],
    ['John 1:29', 'Behold the Lamb of God'],
  ],
});

describe('L717: for ever is taught straight, and nobody is trapped by it', () => {
  const texts = { adult: lesson.lesson, ...lesson.levels };
  it('no level tells anyone to stay where they are being hurt', () => {
    for (const [band, t] of Object.entries(texts)) expect(t, band).toMatch(/hurt|harms you/);
    expect(lesson.levels.child).toMatch(/Tell a grown-up you trust right away/);
    expect(lesson.levels.teen).toMatch(/988/);
  });
  it('it says where the Word stops, and that not everybody goes to the same end', () => {
    for (const band of ['adult', 'teen', 'senior']) {
      expect(texts[band], band).toMatch(/neither marry, nor are given in marriage/);
      expect(texts[band], band).toMatch(/great gulf fixed/);
    }
  });
});
