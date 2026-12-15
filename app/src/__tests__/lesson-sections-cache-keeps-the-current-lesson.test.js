// The section-lead cache never drops the leads of the lesson it is filling.
//
// lesson-sections.js remembers, for each paragraph withSectionBreaks cuts, the
// heading it starts with, so sectionLeadOf can name the chapter. The cache is
// bounded. It used to CLEAR itself on overflow, and a clear that fired part-way
// through one lesson's call wiped the leads that lesson had just stored: on
// 2026-12-09 one added lesson moved the clear into ll140's call, which then read
// 10 chapters instead of 13 (lesson-sections.test.js). DR-1845 (#3086) moved the
// clear to the start of withSectionBreaks, between texts and never inside one.
// This test pins that: it fills the cache to its bound with other text, then cuts a
// lesson whose headings end in "?" (which the fallback pattern in sectionLeadOf
// cannot read), so every lead must come from the cache.
import { describe, it, expect } from 'vitest';
import { withSectionBreaks, sectionLeadOf } from '../components/learn-studio/lesson-sections.js';

// The cache's bound in lesson-sections.js (LEADS_BOUND, not exported).
const LEADS_MAX = 4000;

const WORDS = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF', 'HOTEL', 'INDIA', 'JULIET'];
const filler = (i) => {
  const name = String(i)
    .split('')
    .map((d) => WORDS[Number(d)])
    .join(' ');
  return `ONE. WHO IS ${name}? Filler paragraph ${i} for the bound.`;
};

describe('the section-lead cache keeps the lesson it is filling (lesson-sections.js)', () => {
  it('a lesson cut right at the bound keeps every one of its chapter leads', () => {
    for (let i = 0; i < LEADS_MAX; i += 1) withSectionBreaks(filler(i));
    const lesson =
      'ONE. WHO BUILDS THE HOUSE? The Word answers first. TWO. WHY DOES ORDER MATTER? Because of who He is. THREE. WHAT DO WE BRING? Every one of us has something.';
    const paras = withSectionBreaks(lesson).split(/\n\n+/);
    expect(paras).toHaveLength(3);
    expect(paras.map((p) => sectionLeadOf(p).lead)).toEqual(['ONE. WHO BUILDS THE HOUSE?', 'TWO. WHY DOES ORDER MATTER?', 'THREE. WHAT DO WE BRING?']);
  });

  it('PROVEN TO CATCH: a lead the cache has dropped is not recoverable from the text', () => {
    // The fallback pattern stops at the first period, so a heading ending in "?" is cut
    // short to its number: the chapter loses its title unless the cache still holds it.
    expect(sectionLeadOf('ONE. A HEADING NOBODY CACHED? And its body.').lead).toBe('ONE.');
  });
});
