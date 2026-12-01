// @vitest-environment node
// =============================================================================
// a link hands over where it goes (DR-1736)
// =============================================================================
// Darrell, 2026-12-01, Learning Zone open in the Family Operating Systems door:
// "Clicking on one of these takes you to nowhere specific?!!!!!!!!!!!! Fix it!!!!!"
// "All links should go to it's preidentified space!!!!!!"
//
// THE OLD ROAD: openLearnCourse opened the Learn tab and then POLLED the DOM for
// `[data-testid="ls-course-<key>"]`, 60 tries at 100ms, and clicked it. Six
// seconds later, if that element had not appeared, the poll expired in silence
// and the reader sat on Learn's landing. Its own test planted the card in a fake
// document, so the hunt always succeeded under test and could only fail live.
//
// THE PROOF THAT MATTERS: the destination survives with NO document at all. If
// the landing still depends on a selector, `doc: null` loses it.
// =============================================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { openLearnCourse } from '../lib/learn-discover-nav.js';
import {
  requestLearnDestination,
  takeLearnDestination,
  subscribeLearnDestination,
  resetLearnDestination,
  DESTINATION_MAX_AGE_MS,
} from '../lib/learn-destination.js';

describe('the destination is handed over, not hunted', () => {
  beforeEach(() => resetLearnDestination());

  it('PROVEN TO CATCH: a course link lands with NO document to hunt in', () => {
    // doc:null is the old road's blind spot -- nothing to query, nothing to click.
    openLearnCourse('healthy-living', { openLearn: () => {}, doc: null });
    expect(takeLearnDestination()).toMatchObject({ courseKey: 'healthy-living' });
  });

  it('reaches a Learn already on screen, at once', () => {
    const seen = [];
    subscribeLearnDestination((d) => seen.push(d.courseKey));
    openLearnCourse('stock-market', { openLearn: () => {}, doc: null });
    expect(seen).toEqual(['stock-market']);
  });

  it('a dead link says so instead of sending the reader nowhere', () => {
    expect(requestLearnDestination({})).toBe(false);
    expect(requestLearnDestination({ courseKey: '' })).toBe(false);
    expect(takeLearnDestination()).toBe(null);
  });

  it('carries a shelf as well as a course', () => {
    expect(requestLearnDestination({ shelf: 'relationships' })).toBe(true);
    expect(takeLearnDestination()).toMatchObject({ shelf: 'relationships' });
  });

  it('is consumed once, so it cannot replay into a later visit', () => {
    requestLearnDestination({ courseKey: 'real-estate' });
    expect(takeLearnDestination().courseKey).toBe('real-estate');
    expect(takeLearnDestination()).toBe(null);
  });

  it('a stale request is dropped rather than hijacking a later reader', () => {
    requestLearnDestination({ courseKey: 'business' }, { now: 0 });
    expect(takeLearnDestination(DESTINATION_MAX_AGE_MS + 1)).toBe(null);
  });

  it('Learn Studio takes it, with no DOM read in the landing path', () => {
    const src = require('node:fs').readFileSync(new URL('../components/learn-studio/LearnStudio.jsx', import.meta.url), 'utf8');
    expect(src).toContain('subscribeLearnDestination');
    expect(src).toContain("takeLearnDestination(undefined, { want: 'place' })");
    expect(src).toContain('setCourseKey(destination.courseKey)');
  });
});
