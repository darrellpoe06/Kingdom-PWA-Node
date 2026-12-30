// =============================================================================
// The lessons one person chose, how far, at what level (DR-0844)
// =============================================================================
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { lessonsWalked, walkedLine } from '../lib/lessons-walked.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const H = vi.hoisted(() => ({ records: [], error: null, asked: [] }));
vi.mock('../lib/learner-records-sync.js', () => ({ fetchLearnerRecords: async (o) => (H.asked.push(o), H.error ? { records: [], error: H.error } : { records: H.records }) }));
vi.mock('../lib/lesson-pipeline.js', () => ({ findLessonInCatalog: (id) => (String(id).endsWith('l197') ? { lessonId: 'l197', courseKey: 'living-lessons', title: 'Think Soberly', number: 'L197' } : null) }));

import LessonsWalked from '../components/LessonsWalked.jsx';

const ROWS = [
  { user_id: 'u-me', lesson_id: 'l197', course_key: 'living-lessons', age_band: 'adult', completed_at: '2026-10-08T10:00:00Z', quiz_pct: 92, quiz_passed: true, quiz_attempts: 2, quiz_at: '2026-10-08T10:30:00Z', updated_at: '2026-10-08T10:30:00Z' },
  { user_id: 'u-me', lesson_id: 'l150', course_key: 'living-lessons', age_band: 'adult', completed_at: null, quiz_pct: 75, quiz_passed: true, quiz_attempts: 1, quiz_at: '2026-10-01T10:00:00Z', updated_at: '2026-10-01T10:00:00Z' },
  { user_id: 'u-me', lesson_id: 'w1', course_key: 'sovereign-ai', age_band: 'teen', completed_at: '2026-09-20T10:00:00Z', quiz_pct: null, quiz_attempts: 0, updated_at: '2026-09-20T10:00:00Z' },
  { user_id: 'u-other', lesson_id: 'l197', course_key: 'living-lessons', completed_at: '2026-10-08T10:00:00Z', quiz_attempts: 3, updated_at: '2026-10-08T10:00:00Z' },
];

describe('the walk (pure)', () => {
  it('keeps one person\'s lessons, newest first, named from the catalog, banded, and counted by course and level', () => {
    const w = lessonsWalked(ROWS, 'u-me', { titleOf: (id) => (id === 'l197' ? 'L197 Think Soberly' : null) });
    expect(w.lessons.map((l) => [l.title, l.completed, l.band, l.attempts, l.lastAt])).toEqual([
      ['L197 Think Soberly', true, 'mastered', 2, '2026-10-08'],
      ['l150', false, 'passing', 1, '2026-10-01'],
      ['w1', true, 'not-yet', 0, '2026-09-20'],
    ]);
    expect(w.counts).toEqual({ lessons: 3, completed: 2, attempts: 3, tested: 2, bands: { mastered: 1, strong: 0, passing: 1, working: 0, 'not-yet': 1 } });
    expect(w.byCourse).toEqual([{ courseKey: 'living-lessons', lessons: 2, completed: 1, attempts: 3 }, { courseKey: 'sovereign-ai', lessons: 1, completed: 1, attempts: 0 }]);
    expect(w.byLevel).toEqual([{ level: 'adult', n: 2 }, { level: 'teen', n: 1 }]);
    expect(walkedLine(w)).toBe('3 lessons walked, 2 completed, across 2 courses · levels: 2 at adult, 1 at teen · tested 2 (1 mastered, 1 passing; 3 attempts) · last 2026-10-08.');
    expect(walkedLine(lessonsWalked(ROWS, 'u-nobody'))).toBe('No lesson walked yet.');
    expect(lessonsWalked(ROWS, null).counts.lessons).toBe(4);
  });
});

describe('the fold, rendered', () => {
  let container; let root;
  afterEach(() => { if (root) act(() => root.unmount()); if (container) container.remove(); root = container = null; H.records = []; H.error = null; H.asked = []; });
  async function mount(props) {
    container = document.createElement('div'); document.body.appendChild(container);
    await act(async () => { root = createRoot(container); root.render(createElement(LessonsWalked, props)); });
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
  }
  it('carries the goal, the line, and each lesson with its level and band; compact keeps the line only', async () => {
    H.records = ROWS;
    await mount({ userId: 'u-me' });
    expect(container.textContent).toContain('filled with Yahweh’s perspectives, explicitly, the Highest Authority and Level');
    expect(container.querySelector('[data-testid="lessons-walked-line"]').textContent).toContain('3 lessons walked, 2 completed');
    const rows = Array.from(container.querySelectorAll('[data-testid="lessons-walked-row"]'));
    expect(rows.map((r) => r.getAttribute('data-band'))).toEqual(['mastered', 'passing', 'not-yet']);
    expect(rows[0].textContent).toContain('L197 Think Soberly · living-lessons · adult · completed · Mastered (92%, 2 attempts) · 2026-10-08');
    expect(container.textContent).toContain('Each opening is under Everything they opened');
    await act(async () => root.unmount()); root = null; container.remove();
    await mount({ userId: 'u-me', compact: true });
    expect(container.querySelectorAll('[data-testid="lessons-walked-row"]').length).toBe(0);
    expect(container.querySelector('[data-testid="lessons-walked-line"]').textContent).toContain('3 lessons walked');
  });
  // Darrell 2026-12-19: "The 139 records I want to be able to see!!!!!!" The
  // list showed 12 of 151 and "and 139 more" was words, not a door.
  it('every record can be opened: the more-line shows them all and folds back', async () => {
    H.records = Array.from({ length: 30 }, (_, i) => ({ user_id: 'u-me', lesson_id: `x${i}`, course_key: 'living-lessons', age_band: 'adult', completed_at: '2026-10-01T10:00:00Z', quiz_attempts: 0, updated_at: `2026-10-${String(30 - i).padStart(2, '0')}T10:00:00Z` }));
    await mount({ userId: 'u-me' });
    const rows = () => container.querySelectorAll('[data-testid="lessons-walked-row"]').length;
    expect(rows()).toBe(12);
    const btn = container.querySelector('[data-testid="lessons-walked-all"]');
    expect(btn.textContent).toBe('Show all 30 (and 18 more)');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    await act(async () => btn.click());
    expect(rows()).toBe(30);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(btn.textContent).toBe('Show the first 12 only');
    await act(async () => btn.click());
    expect(rows()).toBe(12);
  });
  it('a short list has no more-line', async () => {
    H.records = ROWS;
    await mount({ userId: 'u-me' });
    expect(container.querySelector('[data-testid="lessons-walked-all"]')).toBeNull();
  });
  // Darrell 2026-12-25, on his son's page: "We had a lot of reading done for both kids!!!!"
  it('a read that failed never says nothing was read, and one tap reads it again', async () => {
    H.error = new Error('the record did not answer within 12 seconds');
    await mount({ userId: 'u-me' });
    expect(container.querySelector('[data-testid="lessons-walked-reason"]').textContent).toContain('did not answer');
    expect(container.querySelector('[data-testid="lessons-walked-line"]')).toBeNull();
    expect(container.textContent).not.toContain('No lesson walked yet');
    H.error = null; H.records = ROWS;
    await act(async () => container.querySelector('[data-testid="lessons-walked-again"]').click());
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(container.querySelector('[data-testid="lessons-walked-line"]').textContent).toContain('3 lessons walked');
    expect(container.querySelector('[data-testid="lessons-walked-reason"]')).toBeNull();
  });
  it('asks for this one person, without the exam ledger, and tries again by itself', async () => {
    H.error = new Error('down');
    await mount({ userId: 'u-me' });
    expect(H.asked[0]).toEqual({ userId: 'u-me', light: true });
    H.error = null; H.records = ROWS;
    await act(async () => { await new Promise((r) => setTimeout(r, 1700)); });
    expect(H.asked.length).toBe(2);
    expect(container.querySelector('[data-testid="lessons-walked-line"]').textContent).toContain('3 lessons walked');
  });
  it('still says no lesson yet when the record answered and holds none', async () => {
    await mount({ userId: 'u-nobody' });
    expect(container.querySelector('[data-testid="lessons-walked-line"]').textContent).toBe('No lesson walked yet.');
  });
});
