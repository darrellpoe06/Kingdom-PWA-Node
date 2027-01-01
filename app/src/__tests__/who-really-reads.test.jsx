// Who really reads the lessons (DR-2654). The times are a real pattern seen on 2027-01-01; the reader is made up.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { startReadingClock, STILL_WITH_IT_MS } from '../lib/reading-clock.js';
import { pickLessons, readingReport, realTries, sittings, SORTS, verdictOf } from '../lib/reading-report.js';
import { testWords } from '../components/LessonsReport.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const H = vi.hoisted(() => ({ rows: [], days: [], visits: { total: 0, visits: [] } }));
vi.mock('../lib/learner-records-sync.js', () => ({ fetchLearnerRecords: async () => ({ records: H.rows }) }));
vi.mock('../lib/usage-events.js', () => ({ fetchVisits: async () => H.visits }));
vi.mock('../lib/reading-clock.js', async (real) => ({ ...(await real()), fetchReadingDays: async () => H.days }));
vi.mock('../lib/lesson-pipeline.js', () => ({ findLessonInCatalog: () => null }));

const at = (clock, day = '2027-01-01') => `${day}T${clock}-06:00`;
const t = (clock, pct, taken) => ({ at: at(clock), pct, passed: pct >= 70, ...(taken ? { taken } : {}) });
const row = (lessonId, quizHistory, more = {}) => ({
  userId: 'u',
  lessonId,
  courseKey: 'living-lessons',
  ageBand: 'child',
  quizPct: quizHistory.length ? Math.max(...quizHistory.map((x) => x.pct)) : null,
  quizPassed: quizHistory.some((x) => x.passed),
  quizHistory,
  updatedAt: quizHistory.at(-1)?.at || null,
  ...more,
});
const A = row('ll17-a', [t('10:40:11', 80), t('10:40:22', 100)]);
const B = row('ll18-b', [t('10:41:17', 0), t('10:41:21', 0), t('10:41:22', 0), t('10:41:23', 0), t('10:41:44', 100), t('10:41:45', 100), t('10:41:46', 100)]);

describe('what the record adds up to', () => {
  it('PROVEN TO CATCH: three tests one after another with no time to read is never called mastered', () => {
    const { lessons, figures } = readingReport([A, B], [], { userId: 'u' });
    const b = lessons.find((l) => l.lessonId === 'll18-b');
    expect(b.verdict).toBe('answers');
    expect(b.test).toBe('passed');
    expect(figures.understood).toBe(0);
    expect(testWords(b)).toBe('Test 100% best of 2 tries, the first 0%, the button pressed 7 times');
  });
  it('a button pressed again and again is one try', () => expect(realTries(B.quizHistory).map((x) => x.pressed)).toEqual([4, 3]));
  it('says what it does not know, and never guesses', () => {
    const { lessons } = readingReport([A], [], { userId: 'u' });
    expect(lessons[0].verdict).toBe('unknown');
  });
  it('time given, half of it, part of it, and none of it', () => {
    const need = 400;
    expect(verdictOf({ seconds: 380, need, words: 900, reached: 100 }).key).toBe('read');
    // A fast reader is a fast reader: three times the usual pace is still reading.
    expect(verdictOf({ seconds: 130, need, words: 900, reached: 100 }).key).toBe('read');
    expect(verdictOf({ seconds: 60, need, words: 900, reached: 100 }).key).toBe('skim');
    expect(verdictOf({ seconds: 200, need, reached: 50 }).key).toBe('part');
    expect(verdictOf({ seconds: 30, need, reached: 5, tries: [{}] }).key).toBe('answers');
    expect(verdictOf({ seconds: 30, need, reached: 5 }).key).toBe('opened');
    expect(verdictOf({ seconds: 300, listened: 300, need, reached: 20 }).key).toBe('read');
  });
  it('a lesson read in full and then all right is understood', () => {
    const good = row('ll20-c', [t('12:00:00', 100, { reading: 'after', readPct: 100, rushed: false })]);
    const r = readingReport(
      [good],
      [{ lesson_id: 'll20-c', seconds: 400, listened: 0, words: 900, reached: 100, first_at: at('11:50:00'), last_at: at('11:58:00') }],
      { userId: 'u' }
    );
    expect(r.lessons[0]).toMatchObject({ verdict: 'read', test: 'understood' });
  });
  it('every sort orders, and every pick picks', () => {
    const { lessons } = readingReport([A, B], [{ lesson_id: 'll17-a', seconds: 300, words: 900, reached: 100, last_at: at('10:39:00') }], { userId: 'u' });
    expect(pickLessons(lessons, { sort: 'most' })[0].lessonId).toBe('ll17-a');
    expect(pickLessons(lessons, { sort: 'least' })[0].lessonId).toBe('ll18-b');
    expect(pickLessons(lessons, { sort: 'look' })[0].lessonId).toBe('ll18-b');
    expect(pickLessons(lessons, { sort: 'oldest' })[0].lessonId).toBe('ll17-a');
    expect(pickLessons(lessons, { verdict: 'answers' }).map((l) => l.lessonId)).toEqual(['ll18-b']);
    expect(new Set(SORTS.map((s) => s.key)).size).toBe(SORTS.length);
  });
  it('a sitting says when they came, how long, and what they did', () => {
    const [s, older] = sittings(
      [
        { at: at('10:38:12'), name: 'church', door: 'lovecorner' },
        { at: at('08:00:00'), name: 'church' },
      ],
      [A, B],
      [],
      { pageOf: () => 'Church' }
    );
    expect(s.tests.map((x) => x.pct)).toEqual([80, 100, 0, 100]);
    expect((s.to - s.from) / 1000).toBe(214);
    expect(older.tests).toEqual([]);
  });
});

describe('the clock', () => {
  beforeEach(() => vi.useFakeTimers({ now: Date.parse('2027-01-02T16:00:00Z') }));
  afterEach(() => vi.useRealTimers());
  const run = (facts = {}) => {
    const sent = [];
    const stop = startReadingClock({
      lessonId: 'll1',
      facts: () => ({ words: 900, band: 'child', courseKey: 'c', reached: 0.5, ...facts }),
      send: async (r) => (sent.push(r), 'sent'),
    });
    return { sent, stop, total: () => sent.reduce((n, r) => n + r.p_seconds, 0) };
  };
  it('PROVEN TO CATCH: a phone left open on a table stops counting', async () => {
    const c = run();
    await vi.advanceTimersByTimeAsync(20 * 60000);
    c.stop();
    expect(c.total()).toBeGreaterThan(80);
    expect(c.total()).toBeLessThanOrEqual(STILL_WITH_IT_MS / 1000 + 5);
  });
  it('a touch or a scroll keeps it going, and being read aloud needs neither', async () => {
    const c = run();
    for (let i = 0; i < 10; i += 1) {
      await vi.advanceTimersByTimeAsync(60000);
      window.dispatchEvent(new Event('scroll'));
    }
    c.stop();
    expect(c.total()).toBeGreaterThan(580);
    const heard = run({ listening: true });
    await vi.advanceTimersByTimeAsync(10 * 60000);
    heard.stop();
    expect(heard.sent.reduce((n, r) => n + r.p_listened, 0)).toBeGreaterThan(580);
  });
});

describe('the report on the screen', () => {
  it('lists every lesson and sitting with nothing folded, and the picks work', async () => {
    const { default: LessonsReport } = await import('../components/LessonsReport.jsx');
    const { default: WhatTheyDid } = await import('../components/WhatTheyDid.jsx');
    const now = Date.now();
    H.rows = [row('ll18-b', [{ at: new Date(now - 60000).toISOString(), pct: 100, passed: true }])];
    H.visits = { total: 1, visits: [{ at: new Date(now - 300000).toISOString(), name: 'church', door: 'lovecorner' }] };
    const box = document.createElement('div');
    document.body.appendChild(box);
    const root = createRoot(box);
    const many = Array.from({ length: 40 }, (_, i) => row(`ll${100 + i}-x`, [], { updatedAt: at('09:00:00') }));
    await act(async () => root.render(<LessonsReport userId="u" records={[...many, A, B]} days={[]} />));
    expect(box.querySelectorAll('[data-testid="lessons-walked-row"]').length).toBe(42);
    const answers = [...box.querySelectorAll('button')].find((b) => /went to the answers/.test(b.textContent));
    await act(async () => answers.click());
    expect(box.querySelector('[data-testid="lessons-report-count"]').textContent).toBe('1 of 42 lessons');
    await act(async () => root.render(<WhatTheyDid userId="u" />));
    expect(box.querySelectorAll('[data-testid="sitting"]').length).toBe(1);
    expect(box.textContent).toMatch(/at least 4 minutes/);
    expect(box.textContent).toMatch(/Took the test on/);
    await act(async () => root.unmount());
  });
});
