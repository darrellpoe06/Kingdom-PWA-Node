// L701 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll701-that-which-is-your-own-owning-the-work-of-your-hands-renting.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll701-that-which-is-your-own-owning-the-work-of-your-hands-renting',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 701,
  added: '2027-01-02',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Luke 16:12', 'who shall give you that which is your own'],
    ['Proverbs 31:24', 'She maketh fine linen, and selleth it'],
    ['Proverbs 24:27', 'Prepare thy work without'],
    ['Proverbs 27:23', 'Be thou diligent to know the state of thy flocks'],
    ['Deuteronomy 8:18', 'it is he that giveth thee power to get wealth'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L701 — faithful in another’s first, the work of your own hands, and the One who gives power', () => {
  it('every band carries Luke 16:12, the field before the house, and the power to get wealth', () => {
    for (const t of bands()) {
      expect(t).toContain('who shall give you that which is your own');
      expect(t).toContain('Prepare thy work without');
      expect(t).toContain('it is he that giveth thee power to get wealth');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('keeps every deal the speaker’s, and weighs no nation’s trade as His judgment', () => {
    for (const t of [lesson.lesson, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/speaker’s report/);
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) expect(t).toMatch(/no (nation’s trade|country’s business)/);
    expect(reader()).not.toMatch(/link in bio|Join our community/i);
  });

  it('reads Micah 4:4 in its setting', () => {
    expect(lesson.lesson).toMatch(/That picture belongs to its setting, a promise to His people/);
  });

  it('names its sibling and does not re-teach it', () => {
    expect(lesson.lesson).toContain('L649');
  });
});
