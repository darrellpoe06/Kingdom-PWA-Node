// L695 — the shared Living Lesson gate (helpers/living-lesson-gate.js, DR-1477):
// on its own number and day, the spine in every band, every quotation verbatim,
// our voice naming Yahweh, the three talk-together directions per band, real
// band shares and no reworded copy, two parables and ten questions, and no
// spoken word put in double quotes. Add below what is particular to this lesson.
import lesson, { ORDER, ADDED, UNCHECKED } from '../lib/living-lessons/ll695-which-of-you-intending-to-build-sitteth-not-down-first-and.js';
import { livingLessonGate } from './helpers/living-lesson-gate.js';

livingLessonGate({
  id: 'll695-which-of-you-intending-to-build-sitteth-not-down-first-and',
  lesson,
  ORDER,
  ADDED,
  UNCHECKED,
  order: 695,
  added: '2027-01-01',
  // [reference, a span every text quotes]: at least five the lesson cannot teach without.
  spine: [
    ['Luke 14:28', 'counteth the cost'],
    ['Proverbs 22:7', 'the borrower is servant to the lender'],
    ['James 4:15', 'If the Lord will'],
    ['Romans 13:7', 'Render therefore to all their dues'],
    ['Psalms 127:1', 'Except the LORD build the house'],
  ],
});

import { describe, it, expect } from 'vitest';

const bands = () => [lesson.lesson, ...Object.values(lesson.levels)];
const reader = () => JSON.stringify({ ...lesson, id: '' });

describe('L695 — the builder who counts, the borrower, the neighbor housed, and care with claims', () => {
  it('every band names the borrower’s place, taxes rendered and the builder who counts first', () => {
    for (const t of bands()) {
      expect(t).toContain('the borrower is servant to the lender');
      expect(t).toContain('Render therefore to all their dues');
      expect(t).toMatch(/WEIGHED BY THE WORD\./);
      expect(t).toMatch(/WHY HE ALLOWS IT\.|WHY DOES YAHWEH /);
    }
  });

  it('says once in every band past the child that it is not tax, lending or investment advice, and keeps the claims the speaker’s', () => {
    for (const t of [lesson.lesson, lesson.levels.youth, lesson.levels.teen, lesson.levels.senior]) {
      expect(t).toMatch(/not (tax, lending or investment|money, loan or tax) advice/);
      expect(t).toMatch(/speaker’s own/);
    }
    expect(reader()).not.toMatch(/Supabase|[0-9a-f]{8}-[0-9a-f]{4}-/);
  });

  it('keeps the Fed and the war the speaker’s opinion, and reads Isaiah 5:8 and Jeremiah 22:13 in their setting', () => {
    expect(lesson.lesson).toMatch(/speaker’s opinion, and this lesson takes no side/);
    expect(lesson.lesson).toMatch(/In its setting Isaiah spoke this woe over those in Judah/);
    expect(lesson.lesson).toMatch(/a warning to the heart, not a word against the family/);
    expect(lesson.lesson).toMatch(/to a king of Judah who built himself a fine house/);
    expect(reader()).not.toMatch(/judgment on (Iran|Israel|America|the nations)/i);
  });

  it('teaches honest numbers from the captions’ own slips', () => {
    expect(lesson.lesson).toMatch(/8,000 dollars a month, not 80,000/);
    expect(lesson.lesson).toMatch(/64,800 dollars/);
  });

  it('names its siblings and does not re-teach them', () => {
    for (const id of ['L681', 'L650', 'L676', 'L675', 'L649']) expect(lesson.lesson).toContain(id);
  });
});
