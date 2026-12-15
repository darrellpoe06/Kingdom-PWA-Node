// Lesson pace on the Ops board (DR-1880). The numbers are summed from the pull
// request record; a read that failed must never render as a zero.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LessonPaceStrip from '../components/LessonPaceStrip.jsx';
import { lessonPace, plainHours, localDay, isLessonBranch, OPEN_PAGE } from '../lib/lesson-pace.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const NOW = Date.parse('2026-12-15T02:30:00Z'); // 8:30 PM Central, 12-14
const ZONE = 'America/Chicago';
const merged = (number, createdAt, mergedAt, branch = `claude/lesson-${number}`) => ({ number, title: 't', branch, createdAt, mergedAt });
const opened = (number, createdAt, branch = `claude/lesson-${number}`) => ({ number, branch, createdAt });

const MERGES = [
  merged(1, '2026-12-14T18:00:00Z', '2026-12-15T00:30:00Z'), // 6.5 h, lands 6:30 PM 12-14 Central
  merged(2, '2026-12-09T02:00:00Z', '2026-12-09T12:00:00Z'), // 10 h
  merged(3, '2026-12-09T08:00:00Z', '2026-12-09T10:00:00Z'), // 2 h
  merged(4, '2026-12-01T00:00:00Z', '2026-12-08T04:00:00Z', 'claude/other-work'), // not a lesson
];

describe('lessonPace', () => {
  it('counts only lesson branches', () => {
    expect(isLessonBranch('claude/lesson-ll388-row-0a154fb3')).toBe(true);
    expect(isLessonBranch('claude/lesson-train-1797299997')).toBe(true);
    expect(isLessonBranch('ccr-102b27de-l9z8o1')).toBe(false);
    expect(lessonPace({ open: [], merges: MERGES, now: NOW, zone: ZONE }).mergedInWindow).toBe(3);
  });

  it('gives the typical and the longest wait from opened to merged', () => {
    const p = lessonPace({ open: [], merges: MERGES, now: NOW, zone: ZONE });
    expect(p.typicalHoursToMerge).toBe(6.5);
    expect(p.longestHoursToMerge).toBe(10);
    expect(p.mergedLast24h).toBe(1);
  });

  it("files a merge under the reader's own day, not the UTC day", () => {
    const p = lessonPace({ open: [], merges: MERGES, now: NOW, zone: ZONE });
    expect(p.days).toEqual([
      { day: '2026-12-14', count: 1 },
      { day: '2026-12-09', count: 2 },
    ]);
    expect(localDay('2026-12-15T00:30:00Z', 'UTC')).toBe('2026-12-15');
  });

  it('names the window by the oldest merge of any kind in the read', () => {
    expect(lessonPace({ open: [], merges: MERGES, now: NOW, zone: ZONE }).windowStart).toBe('2026-12-08T04:00:00Z');
  });

  it('counts the lessons still open and the age of the oldest', () => {
    const p = lessonPace({
      open: [opened(9, '2026-12-13T02:30:00Z'), opened(8, '2026-12-14T02:30:00Z'), opened(7, '2026-12-01T00:00:00Z', 'feat/x')],
      merges: [],
      now: NOW,
      zone: ZONE,
    });
    expect(p.openNow).toBe(2);
    expect(p.oldestOpenHours).toBe(48);
    expect(p.openMayBeCut).toBe(false);
  });

  it('says the open list may be cut short when it came back full', () => {
    const full = Array.from({ length: OPEN_PAGE }, (_, i) => opened(i, '2026-12-14T00:00:00Z'));
    expect(lessonPace({ open: full, merges: [], now: NOW }).openMayBeCut).toBe(true);
  });

  it('an unread list is null, never zero', () => {
    const p = lessonPace({ open: null, merges: null, now: NOW });
    expect(p.openNow).toBeNull();
    expect(p.mergedInWindow).toBeNull();
    expect(p.mergedLast24h).toBeNull();
    expect(p.typicalHoursToMerge).toBeNull();
  });

  it('words a wait in one plain unit', () => {
    expect(plainHours(null)).toBe('not measured');
    expect(plainHours(0.55)).toBe('33 minutes');
    expect(plainHours(6.9)).toBe('6.9 hours');
    expect(plainHours(172.4)).toBe('7.2 days');
  });
});

describe('LessonPaceStrip', () => {
  let container;
  let root;
  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });
  const render = (props) => act(() => root.render(<LessonPaceStrip now={NOW} zone={ZONE} {...props} />));

  it('shows what landed, what waits and how long one waits', () => {
    render({ open: [opened(9, '2026-12-13T02:30:00Z'), opened(8, '2026-12-14T02:30:00Z')], delivery: { ok: true, merges: MERGES, notice: '' } });
    const text = container.textContent;
    expect(text).toContain('2 waiting to merge');
    expect(text).toContain('Landed in the last 24 hours: 1');
    expect(text).toContain('typically waits 6.5 hours');
    expect(text).toContain('longest 10 hours');
    expect(text).toContain('since 2026-12-07');
    expect(text).toContain('oldest one still open has waited 2 days');
    expect(container.querySelector('[data-testid="lesson-pace-days"]').textContent).toContain('12-14 1 · 12-09 2');
  });

  it('a failed merged read shows no wait and no landed count', () => {
    render({ open: [opened(9, '2026-12-14T02:30:00Z')], delivery: { ok: false, merges: [], notice: 'rate-limited' } });
    const text = container.textContent;
    expect(text).toContain('could not be read (rate-limited)');
    expect(text).not.toContain('Landed in the last 24 hours');
    expect(text).not.toContain('typically waits');
    expect(text).toContain('1 waiting to merge');
  });

  it('with neither read it says unreadable and paints nothing', () => {
    render({ open: null, delivery: { ok: false, merges: [], notice: 'http 500' } });
    expect(container.querySelector('[data-testid="lesson-pace-unread"]').textContent).toContain('unreadable right now (http 500)');
    expect(container.querySelector('[data-testid="lesson-pace"]')).toBeNull();
  });

  it('a failed open read never says none are waiting', () => {
    render({ open: null, delivery: { ok: true, merges: MERGES, notice: '' } });
    expect(container.textContent).toContain('open count not read');
    expect(container.textContent).not.toContain('none waiting');
  });
});
