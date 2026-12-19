// =============================================================================
// The months fold on the real Learn tree (DR-0732, split from DR-0626's file)
// =============================================================================
// These two tests mount the whole Living Lessons catalog in the real Learn tree.
// With the other three mounts in living-lessons-order.test.jsx, one worker held
// five full mounts and passed the CI worker's 4 GB heap (measured 2026-12-01:
// 5.0 GB on main, 5.1 GB with DR-1713's lessons). Same assertions, own worker.
// 2026-12-19: this file's three mounts peaked at 4.85 GB with a lesson train's
// seven new Living Lessons, at the edge of the same heap, so the fold-all test
// (two mounts) has its own worker in living-lessons-order-folds-all.test.jsx.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('on the real Learn tree: the months fold', () => {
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

  // THE MONTHS FOLD AND STAY AT THE TOP (DR-0732; Darrell 2026-10-01).
  it('a month heading folds its lessons on a tap, keeps its count, and stays sticky at the top of the scroll', () => {
    window.localStorage.setItem('poetech.learn.lessonOrder.v1', JSON.stringify({ 'living-lessons': 'number' })); // this test is about number order; unpicked, the list opens newest first (DR-1808)
    mount();
    pick(/Living Lessons from the Word/);
    const list = () => nav().querySelector('[data-testid="course-lesson-list"]');
    const july = () => list().querySelector('li[data-month-heading="month-2026-07"]');
    expect(july().className).toMatch(/\bsticky\b/);
    expect(july().className).toMatch(/\btop-0\b/);
    const before = rowNums().length;
    const julyBtn = july().querySelector('[data-testid="month-fold"]');
    expect(julyBtn.getAttribute('aria-expanded')).toBe('true');
    const julyCount = Number(july().getAttribute('data-count'));
    act(() => julyBtn.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(july().getAttribute('data-folded')).toBe('true');
    expect(july().querySelector('[data-testid="month-fold"]').getAttribute('aria-expanded')).toBe('false');
    expect(july().textContent).toMatch(/July 2026/);
    expect(rowNums().length).toBe(before - julyCount);
    // Other months are untouched: June's L1 still shows.
    expect(firstRow().textContent).toMatch(/^L1 · Jun 24, 2026 · /);
    // Open it again: every row is back.
    act(() =>
      july()
        .querySelector('[data-testid="month-fold"]')
        .dispatchEvent(new MouseEvent('click', { bubbles: true }))
    );
    expect(rowNums().length).toBe(before);
  });
});
