// =============================================================================
// The lesson order on the real Learn tree: opens newest, and by number (DR-0626, DR-1808)
// =============================================================================
// These tests mount the whole Living Lessons catalog in the real Learn tree.
// Every mount holds memory until the worker ends, so they run two mounts to a
// worker (measured 2026-12-19: the four mounts that lived in
// living-lessons-order.test.jsx peaked at 4.8 GB on main and 5.2 GB once a lesson
// train added seven Living Lessons, past the CI worker's 4 GB heap in run
// 50446381251; two mounts peak near 3.6 GB). Same assertions, own worker.
// Split from living-lessons-order.test.jsx, which keeps the checks that mount nothing.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { lessonNumber } from '../lib/lesson-order.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// The highest lesson number in the course today, read from the course (DR-0642).
const TOP = Math.max(...LIVING_LESSONS_MODULES.map((m) => lessonNumber(m)));

describe('on the real Learn tree: the default and number order', () => {
  let container, root;
  beforeEach(() => {
    window.localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    window.localStorage.clear();
  });
  const extraCourses = buildCatalogCourseDescriptors();
  const mount = () =>
    act(() =>
      root.render(
        createElement(ChurchLearn, {
          extraCourses,
          progress: {},
          toggleModule: () => {},
          quizState: {},
          recordQuiz: () => {},
          learnLevel: 'auto',
          setLearnLevel: () => {},
          ageBand: 'adult',
          setAgeBand: () => {},
        })
      )
    );
  const choose = (sel, value) =>
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
      setter.call(sel, value);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
  const pick = (titleRe) => {
    const sel = container.querySelector('#learn-course-pick');
    const opt = [...sel.querySelectorAll('option')].find((o) => titleRe.test(o.textContent || ''));
    if (!opt) throw new Error(`no option for ${titleRe}`);
    choose(sel, opt.value);
  };
  const nav = () => container.querySelector('[data-testid="course-lessons-first"]');
  const rowNums = () =>
    [...nav().querySelectorAll('[data-testid="course-lesson-list"] > li[data-lesson-id] [data-lesson-number]')].map((s) =>
      Number(s.getAttribute('data-lesson-number'))
    );
  const firstRow = () => nav().querySelector('[data-testid="course-lesson-list"] > li[data-lesson-id]');
  it('ALL LESSONS OPENS ON THE LATEST (DR-1808): unpicked, the newest lesson is the first row', () => {
    mount();
    pick(/Living Lessons from the Word/);
    expect(container.querySelector('#learn-lesson-order').value).toBe('newest');
    expect(rowNums()[0]).toBe(TOP);
  });

  it('by number, first to last: L1 first, every row shows its own number and day, no division headings', () => {
    window.localStorage.setItem('poetech.learn.lessonOrder.v1', JSON.stringify({ 'living-lessons': 'number' })); // this test is about number order; unpicked, the list opens newest first (DR-1808)
    mount();
    pick(/Living Lessons from the Word/);
    const sel = container.querySelector('#learn-lesson-order');
    expect(sel, 'the Order select must render beside Show').toBeTruthy();
    expect(sel.value).toBe('number');
    expect([...sel.querySelectorAll('option')].map((o) => o.textContent)).toEqual([
      'By number, oldest first',
      'Newest first',
      'A to Z',
      'Z to A',
      'By the Word’s divisions',
      'Most hearts',
    ]);
    const nums = rowNums();
    expect(nums.length).toBe(LIVING_LESSONS_MODULES.length);
    expect(nums[0]).toBe(1);
    expect(nums.every((n, i) => i === 0 || n > nums[i - 1])).toBe(true);
    expect(firstRow().textContent).toMatch(/^L1 · Jun 24, 2026 · /);
    expect(nav().textContent).toContain('L192 · Sep 24, 2026');
    expect(nav().querySelectorAll('li[data-shelf-heading]').length).toBe(0);
    expect(nav().querySelector('li[data-month-heading="month-2026-06"]').textContent).toMatch(/June 2026/);
    expect(nav().querySelector('details')).toBe(null);
  });

  // The month-fold tests live in living-lessons-order-folds.test.jsx: five full
  // mounts of the real Learn tree in one worker passed 4 GB (CI, 2026-12-01).
});
