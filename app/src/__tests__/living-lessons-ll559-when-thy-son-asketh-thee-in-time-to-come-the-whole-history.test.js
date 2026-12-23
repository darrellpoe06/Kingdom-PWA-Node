// L559 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll559-when-thy-son-asketh-thee-in-time-to-come-the-whole-history.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll559-when-thy-son-asketh-thee-in-time-to-come-the-whole-history',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 559,
  added: '2026-12-23',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Deuteronomy 6:21', 'We were Pharaoh’s bondmen in Egypt'],
    ['Ezekiel 18:20', 'The son shall not bear the iniquity of the father'],
    ['Proverbs 22:22', 'Rob not the poor, because he is poor'],
    ['Acts 17:26', 'hath made of one blood all nations of men'],
    ['Proverbs 31:8', 'Open thy mouth for the dumb'],
  ],
});

import { describe, it, expect } from 'vitest';

describe('L559 — the documented history stated, every verdict on a people kept as a speaker’s', () => {
  it('every band carries WHY HE ALLOWS IT (the child asks why) and WEIGHED BY THE WORD', () => {
    for (const [k, t] of Object.entries(lesson.levels)) {
      expect(t, k).toMatch(k === 'child' ? /WHY DOES YAHWEH LET/ : /WHY HE ALLOWS IT/);
      expect(t, k).toMatch(/WEIGHED BY THE WORD/);
    }
  });
  it('the siblings are named and UNCHECKED tiers documented and reported, with a date', () => {
    expect(lesson.lesson).toMatch(/L79, L452, L467 and L506/);
    expect(UNCHECKED).toMatch(/Documented and stated plainly/);
    expect(UNCHECKED).toMatch(/re-review: \d{4}-\d{2}-\d{2}/);
  });
});
