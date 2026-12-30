// DR-2284. Darrell, 2026-12-23: test the economics and keep the good; say what the
// link says; judge fruit without condemning; finish the parables. Lessons written
// before that night are listed by name and leave the list as each is worked.
import { describe, it, expect } from 'vitest';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

const num = (L) => Number((/^ll(\d+)-/.exec(L.id) || [])[1]);
const strings = (n) => (typeof n === 'string' ? [n] : n && typeof n === 'object' ? Object.values(n).flatMap(strings) : []);

const LEFT_UNTESTED =
  /\b(figures?|numbers?|comparisons?|statistics|economic claims?|financial claims?)\b[^.;"?)]{0,40}\b(is|are|stay|stays|remain) (his|hers|theirs)\b|\bfigures theirs\b/;
const DODGED = /\b(give|gives|make) no verdict on|verdict on any (man|heart)|Only Yahweh knows hearts/;
const NOT_RELAYED = /LINE NOT RELAYED|ONE LINE WE DON/;

// Waiting to be worked. This list only shrinks. re-review: 2027-01-06
const WAITING = {
  untested: [220, 257, 263, 310, 335, 439, 442, 451, 452, 454, 467, 473, 494, 501, 504, 516, 531, 532, 547, 548, 555, 567, 569, 580, 581, 594],
  dodged: [61, 209, 303, 314, 317, 515, 569, 575, 586, 587, 588, 589, 590, 591, 594, 595, 596],
};

const hits = (re) => LIVING_LESSONS_MODULES.filter((L) => strings({ ...L, id: '' }).some((t) => re.test(t))).map(num);

describe('a lesson works what it was sent', () => {
  it('no speaker’s numbers are set aside untested', () => {
    expect(hits(LEFT_UNTESTED).filter((n) => !WAITING.untested.includes(n))).toEqual([]);
  });
  it('no lesson dodges the judging of fruit (John 7:24)', () => {
    expect(hits(DODGED).filter((n) => !WAITING.dodged.includes(n))).toEqual([]);
  });
  it('no lesson hides from the reader what was said', () => {
    expect(hits(NOT_RELAYED)).toEqual([]);
  });
  it('a lesson that has been worked leaves the list', () => {
    expect(WAITING.untested.filter((n) => !hits(LEFT_UNTESTED).includes(n))).toEqual([]);
    expect(WAITING.dodged.filter((n) => !hits(DODGED).includes(n))).toEqual([]);
  });
  it('from L609 on, and in the lessons rebuilt that night, both parables land their point', () => {
    const due = LIVING_LESSONS_MODULES.filter((L) => num(L) >= 609 || [597, 598].includes(num(L)));
    expect(due.length).toBeGreaterThanOrEqual(3);
    for (const L of due) for (const s of L.stories) expect(s.body, `${L.id}: ${s.title}`).toContain('Here is the point.');
  });
  it('PROVEN-TO-CATCH: the lines he read that night are caught', () => {
    expect('His economic comparisons are his.').toMatch(/comparisons are his/);
    expect(LEFT_UNTESTED.test('His economic comparisons are his.')).toBe(true);
    expect(DODGED.test("We give no verdict on any man's heart.")).toBe(true);
    expect(NOT_RELAYED.test('A LINE NOT RELAYED. He also blames')).toBe(true);
  });
});
