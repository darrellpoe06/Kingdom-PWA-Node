// =============================================================================
// What became of the lessons filed from his links (DR-1814)
// =============================================================================
// Measured 2026-12-08: 47 lesson rows filed from research, none built, and the
// Research page had nowhere to say so. The tag shapes below are the real ones
// read off those rows that day (ids and bodies left out).
import { describe, it, expect } from 'vitest';
import { lessonRowState, researchLessonSummary, whyWaiting, FALLBACK_HOURS, paceOf, paceWords } from '../lib/research-lessons.js';

const NOW = Date.parse('2026-12-08T17:00:00Z');
const base = ['lesson', 'from-research'];
const row = (extra, created = '2026-12-04T13:00:00Z') => ({ id: Math.random().toString(16).slice(2), created_at: created, tags: [...base, ...extra] });

const RATE = row([
  'build:claimed@2026-12-04T13:47:41Z',
  'build:failed@2026-12-04T13:47:59Z',
  'build-failed',
  "build-reason:rate-limited: no version passed every gate (1 written): cli-local cli-local exit 1: HTTP 429 (success): You've hit your weekly limit",
]);
const OAUTH = row([
  'build:failed@2026-12-01T00:03:06Z',
  'build-failed',
  'build-reason:transient: no version passed every gate (1 written): cli-local cli-local exit 1: cli error (success): Failed to refresh OAuth token',
]);
const GATES = row([
  'build:failed@2026-12-01T04:13:44Z',
  'build-failed',
  'build-reason:no version passed every gate (1 written): cli-local repo gates failed (fullLevels,talkTogether)',
]);
const UNTOUCHED = row(['build-requeue:DR-1710', 'build:requeued@2026-11-30T23:00:00Z'], '2026-10-22T10:00:00Z');
const DEAD_CLAIM = row(['lesson-building', 'build:claimed@2026-10-27T02:24:57Z', 'build:writing@2026-10-27T02:25:08Z'], '2026-10-27T02:00:00Z');
const LIVE_CLAIM = row(['lesson-building', 'cloud-claim@2026-12-08T16:50:00Z']);
const BUILT = row(['lesson-captured', 'lesson-id:ll376', 'lesson-pr:3060', 'built-by:cloud-fallback']);

describe('one row', () => {
  it('a captured row is built and names its lesson', () => {
    expect(lessonRowState(BUILT, NOW)).toMatchObject({ state: 'built', lessonId: 'll376', pr: '3060', published: false });
  });

  it('a fresh claim is being written; a claim whose last stage is weeks old is waiting, not building', () => {
    expect(lessonRowState(LIVE_CLAIM, NOW).state).toBe('building');
    expect(lessonRowState(DEAD_CLAIM, NOW).state).toBe('waiting');
    expect(FALLBACK_HOURS).toBe(6);
  });

  it('each waiting row says why in plain words, from the reason on the row', () => {
    expect(lessonRowState(RATE, NOW).why).toBe('The house writer was over its limit.');
    expect(lessonRowState(OAUTH, NOW).why).toBe('The house writer could not sign in.');
    expect(lessonRowState(GATES, NOW).why).toBe('A draft was written and did not pass the checks.');
    expect(lessonRowState(UNTOUCHED, NOW).why).toBe('No writer has taken it yet.');
    expect(whyWaiting(['build-reason:something new'])).toMatch(/does not know yet/);
  });
});

describe('the summary the page prints', () => {
  const rows = [RATE, { ...RATE, id: 'second' }, OAUTH, GATES, UNTOUCHED, DEAD_CLAIM, LIVE_CLAIM, BUILT, { id: 'x', tags: ['research'], created_at: '2026-12-01T00:00:00Z' }];
  const s = researchLessonSummary(rows, NOW);

  it('counts only lesson rows filed from research, by state', () => {
    expect(s).toMatchObject({ filed: 8, built: 1, building: 1, waiting: 6 });
    expect(s.builtLessons).toEqual([{ lessonId: 'll376', published: false }]);
  });

  it('the oldest wait is measured from the row, and reasons are counted, most first', () => {
    expect(s.oldestWaitingDays).toBe(47);
    expect(s.reasons[0]).toEqual({ text: 'The house writer was over its limit.', n: 2 });
    expect(s.reasons.reduce((a, r) => a + r.n, 0)).toBe(6);
  });

  it('PROVEN TO CATCH: a build-failed row is never counted as built, and a dead claim never as being written', () => {
    const lying = researchLessonSummary([RATE, DEAD_CLAIM], NOW);
    expect(lying.built).toBe(0);
    expect(lying.building).toBe(0);
    expect(lying.waiting).toBe(2);
  });

  it('no rows, or nothing filed from research: zero filed (the page then draws no strip)', () => {
    expect(researchLessonSummary([], NOW).filed).toBe(0);
    expect(researchLessonSummary(null, NOW).filed).toBe(0);
  });
});

describe('how long the line takes, from what really happened (DR-2343)', () => {
  const D = 86400000;
  it('clears on a day when more go out than come in', () => {
    const p = paceOf({ waiting: 21, built: 42, filed: 21 }, NOW);
    expect(p.clears).toBe(NOW + 7 * D);
    expect(paceWords(p, 21)).toMatch(/21 came in and 42 were built\. At that pace the line is clear about/);
  });
  it('says so when it will never clear, and when nothing moves', () => {
    expect(paceWords(paceOf({ waiting: 10, built: 5, filed: 9 }, NOW), 10)).toMatch(/More come in than go out/);
    expect(paceWords(paceOf({ waiting: 10, built: 0, filed: 3 }, NOW), 10)).toMatch(/The line is not moving\./);
    expect(paceWords(paceOf({ waiting: 0, built: 1, filed: 1 }, NOW), 0)).toBe('');
  });
  it('counts what was built this week by the day it was built', () => {
    const rows = [row(['lesson-captured', 'build:published@2026-12-07T12:00:00Z'], '2026-11-01T00:00:00Z'), row(['lesson-captured', 'build:published@2026-11-07T12:00:00Z'], '2026-11-01T00:00:00Z'), row([], '2026-12-06T00:00:00Z')];
    expect(researchLessonSummary(rows, NOW).pace).toMatchObject({ built: 1, filed: 1 });
  });
  it('counts a link sent twice once, and a finished copy finishes both', () => {
    const src = 'research-source:one';
    const s = researchLessonSummary([row([src]), row([src, 'lesson-captured', 'lesson-id:ll1']), row(['research-source:two']), row(['research-source:two'])], NOW);
    expect(s).toMatchObject({ rows: 4, filed: 2, built: 1, waiting: 1, lessons: 1 });
    expect(s.reasons.reduce((n, r) => n + r.n, 0)).toBe(1); // the reasons add up to what waits
  });
  it('knows the tower’s own words now', () => {
    expect(whyWaiting(['build-reason:no version passed every gate (1 written): tower-right the staged write reached its budget at part senior-4'])).toBe('The tower ran out of time before it finished writing.');
    expect(whyWaiting(['build-reason:placement sovereign-ai is built by the hourly Routine; this builder writes Living Lessons'])).toMatch(/another course/);
  });
});
