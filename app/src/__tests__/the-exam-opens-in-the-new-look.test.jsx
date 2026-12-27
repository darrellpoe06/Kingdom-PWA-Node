// @vitest-environment jsdom
// DR-2374. Darrell, 2026-12-25, after tapping "Take the exam" on a crown: "After
// clicking the missing test... it takes a user to the old system for reading
// lessons... fix it". Drives the real catalog through the real new-look opener.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LearnStudioPreview from '../components/learn-studio/LearnStudioPreview.jsx';
import CourseRewards from '../components/CourseRewards.jsx';
import { textFor } from '../components/learn-studio/LessonExperience.jsx';
import { courseStanding } from '../lib/course-pace.js';
import { lastLessonMode } from '../lib/learn-last-mode.js';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const COURSES = learnInventory().map((c) => ({ key: c.key, meta: { ...(c.meta || {}), key: c.key }, schedule: c.lessons }));
const BIZ = COURSES.find((c) => /Business Wars as the Case/.test((c.meta && c.meta.title) || ''));
const src = (f) => readFileSync(join(__dirname, '..', f), 'utf8');

let box;
let root;
let open;
let scrolled;
const onOpenLesson = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  onOpenLesson.mockClear();
  window.localStorage.clear();
  scrolled = [];
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this);
  };
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  act(() =>
    root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={onOpenLesson} onExit={vi.fn()} ownerDevice registerOpener={(fn) => (open = fn || open)} />)
  );
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  delete Element.prototype.scrollIntoView;
  vi.useRealTimers();
});

describe('Take the exam opens the exam, in the new look', () => {
  it('the course he tapped: Study shows, its exam is open and brought into view, and the old page is never asked', () => {
    let ok;
    act(() => (ok = open(BIZ.key, BIZ.schedule[2].id, { exam: true })));
    expect(ok).toBe(true);
    const exam = box.querySelector('[data-testid="le-exam"]');
    expect(exam.querySelector('details').open).toBe(true);
    expect(exam.querySelector('[data-testid="le-quiz"]')).toBeTruthy();
    act(() => vi.advanceTimersByTime(600));
    expect(scrolled).toContain(exam);
    expect(onOpenLesson).not.toHaveBeenCalled();
  });
  it('an exam does not make the next lesson open on Study', () => {
    const before = lastLessonMode('read');
    act(() => open(BIZ.key, BIZ.schedule[2].id, { exam: true }));
    expect(lastLessonMode('read')).toBe(before);
  });
  it('a lesson opened any other way keeps the exam folded and does not scroll to it', () => {
    act(() => open(BIZ.key, BIZ.schedule[2].id, { mode: 'study' }));
    act(() => vi.advanceTimersByTime(600));
    const exam = box.querySelector('[data-testid="le-exam"]');
    expect(exam.querySelector('details').open).toBe(false);
    expect(scrolled).not.toContain(exam);
  });
  it('a crown opens its course on the new course page, and an unknown course says no', () => {
    let ok;
    act(() => (ok = open(BIZ.key, null, { course: true })));
    expect(ok).toBe(true);
    expect(box.textContent).toContain('Back to Learn');
    act(() => (ok = open('no-such-course', null, { course: true })));
    expect(ok).toBe(false);
  });
  it('Present is on Watch, Read, Listen and Study, opens the presenter, and closing it comes back to the lesson', () => {
    const tap = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    for (const mode of ['watch', 'read', 'listen', 'study']) {
      act(() => open(BIZ.key, BIZ.schedule[2].id, { mode }));
      // One in the row at the top, and the same one again at the foot (DR-2438).
      const foot = box.querySelector('[data-testid="le-foot-tools"]');
      expect(foot, mode).toBeTruthy();
      expect(foot.querySelectorAll('[data-testid="le-present"]'), `${mode}, at the foot`).toHaveLength(1);
      expect(box.querySelectorAll('[data-testid="le-present"]'), mode).toHaveLength(2);
    }
    tap(box.querySelector('[data-testid="le-present"]'));
    expect(box.querySelector('.le-modes')).toBeNull();
    expect(box.textContent).toContain(BIZ.schedule[2].title);
    const out = [...box.querySelectorAll('button')].map((b) => b.textContent.trim() + '|' + (b.getAttribute('aria-label') || ''));
    expect(out.length).toBeGreaterThan(2);
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    if (!box.querySelector('.le-modes'))
      tap(
        [...box.querySelectorAll('button')].find(
          (b) => /^(×|✕|close|exit|done|back)/i.test(b.textContent.trim()) || /close|exit|end/i.test(b.getAttribute('aria-label') || '')
        )
      );
    if (!box.querySelector('.le-modes')) act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    expect(box.querySelector('.le-modes'), out.join('; ')).toBeTruthy();
    expect(onOpenLesson).not.toHaveBeenCalled();
  });
  it('every lesson in the catalog can open in the new look', () => {
    const cannot = COURSES.flatMap((c) => c.schedule).filter((l) => !textFor(l, 'adult').trim());
    expect(cannot.map((l) => l.id)).toEqual([]);
  });
});

describe('PROVEN TO CATCH: every door in Learn asks the new look first', () => {
  it('no call to the old page stands without it', () => {
    const lines = src('components/ChurchLearn.jsx').split('\n');
    const bare = lines
      .map((l, i) => ({ l, i }))
      .filter(({ l }) => /\bresumeNow\(/.test(l) && !/^\s*(\/\/|\*)/.test(l))
      .filter(({ i }) => !lines.slice(Math.max(0, i - 6), i + 1).some((x) => /viaStudio\(/.test(x)));
    expect(bare.map(({ l }) => l.trim())).toEqual([]);
    expect(lines.filter((l) => /onOpenCourse=\{openCourseFromRecord\}/.test(l))).toEqual([]);
  });
});

describe('a course name is never broken apart', () => {
  it('the name keeps room for whole words and the next step drops below it', () => {
    const at = '2026-12-01T00:00:00.000Z';
    const S = courseStanding([{ lessonId: 'a', courseKey: 'k', completedAt: at, quizPct: null }], { k: ['a', 'b'] });
    const host = document.createElement('div');
    const r = createRoot(host);
    act(() =>
      r.render(
        <CourseRewards standing={S} courseLessonIds={{ k: ['a', 'b'] }} nameOf={() => 'Leasing and Tenant Selection'} onRead={() => {}} onExam={() => {}} />
      )
    );
    const row = host.querySelector('[data-course="k"] button');
    expect(row.className).toMatch(/flex-wrap/);
    expect(row.innerHTML).not.toMatch(/overflow-wrap:anywhere|whitespace-nowrap/);
    act(() => r.unmount());
  });
});
