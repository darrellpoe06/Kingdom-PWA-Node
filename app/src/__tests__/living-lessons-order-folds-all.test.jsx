// =============================================================================
// Fold all months on the real Learn tree (DR-0732, split from DR-0626's file)
// =============================================================================
// These two tests mount the whole Living Lessons catalog in the real Learn tree.
// With the other three mounts in living-lessons-order.test.jsx, one worker held
// five full mounts and passed the CI worker's 4 GB heap (measured 2026-12-01:
// 5.0 GB on main, 5.1 GB with DR-1713's lessons). Same assertions, own worker.
// Split again 2026-12-19 from living-lessons-order-folds.test.jsx: the fold-all
// test mounts twice, so it runs in its own worker.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('on the real Learn tree: fold all months', () => {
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

  it('fold all months leaves a table of contents with counts; open all restores; the folds are kept on the device', () => {
    mount();
    pick(/Living Lessons from the Word/);
    const all = () => nav().querySelector('[data-testid="months-fold-all"]');
    expect(all().textContent).toMatch(/^Fold all \d+ months$/);
    act(() => all().dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(rowNums().length).toBe(0);
    const headings = [...nav().querySelectorAll('li[data-month-heading]')];
    expect(headings.length).toBeGreaterThan(1);
    expect(headings.every((h) => h.getAttribute('data-folded') === 'true')).toBe(true);
    expect(headings.reduce((a, h) => a + Number(h.getAttribute('data-count')), 0)).toBe(LIVING_LESSONS_MODULES.length);
    // THE OTHER NUMBER (Darrell 2026-10-01): how many of each month's lessons
    // are written for every age — summed, it is the catalog's own count.
    const forEveryAge = LIVING_LESSONS_MODULES.filter(
      (m) => m.levels && ['child', 'youth', 'teen', 'senior'].every((b) => typeof m.levels[b] === 'string' && m.levels[b].trim())
    ).length;
    expect(forEveryAge).toBeGreaterThan(0);
    expect(headings.reduce((a, h) => a + Number(h.getAttribute('data-aged')), 0)).toBe(forEveryAge);
    expect(headings.find((h) => Number(h.getAttribute('data-aged')) > 0).textContent).toMatch(/\d+ for every age/);
    expect(all().textContent).toMatch(/^Open all \d+ months$/);
    // Leave and come back: still folded on this device.
    act(() => root.unmount());
    root = createRoot(container);
    mount();
    pick(/Living Lessons from the Word/);
    expect(rowNums().length).toBe(0);
    act(() => all().dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(rowNums().length).toBe(LIVING_LESSONS_MODULES.length);
  });
});
