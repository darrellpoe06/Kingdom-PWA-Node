// L587 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll587-rather-reprove-them-a-second-records-bill-a-veto-overturned.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll587-rather-reprove-them-a-second-records-bill-a-veto-overturned',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 587,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Ephesians 5:11', 'have no fellowship with the unfruitful works of darkness, but rather reprove them'],
    ['Luke 12:2', 'For there is nothing covered, that shall not be revealed'],
    ['Proverbs 31:8', 'Open thy mouth for the dumb'],
    ['Psalms 82:3', 'Defend the poor and fatherless: do justice to the afflicted and needy'],
    ['Proverbs 28:13', 'He that covereth his sins shall not prosper'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L587 — two columns kept, no verdict on any person, why He allows it in every band', () => {
  it('every band is weighed by the Word, answers why He allows it, and leaves hearts to Yahweh', () => {
    for (const text of bands()) {
      expect(text).toContain('WEIGHED BY THE WORD.');
      expect(text).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH LET /);
      expect(text).toMatch(/[Oo]nly Yahweh knows hearts|verdict on (his|any) heart|verdict on any man/);
    }
  });
  it('no official, host, guest or victim is named, every vote count is marked reported, and the first law is left to L437', () => {
    expect(reader()).not.toMatch(
      /Trump|Raskin|Psaki|Blanche|Maxwell|Lutnick|Comey|Budd|Norman|McCary|Tuberville|Massie|Massey|Sherman|McFarland|Turner|Chris /
    );
    for (const text of bands().slice(0, 1).concat([lesson.levels.youth, lesson.levels.teen, lesson.levels.senior])) {
      for (const m of text.matchAll(/415 to 5/g)) {
        expect(text.slice(Math.max(0, m.index - 60), m.index)).toMatch(/reported/);
      }
      expect(text).toMatch(/L437/);
    }
    expect(lesson.lesson).toMatch(/gives no verdict of its own on any person/);
    expect(UNCHECKED).toMatch(/re-review: 2027-03-23/);
  });
});
