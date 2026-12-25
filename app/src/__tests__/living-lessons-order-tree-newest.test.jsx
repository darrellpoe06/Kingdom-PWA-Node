// =============================================================================
// The lesson order on the real Learn tree: newest first is kept, and a short course (DR-0626)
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
import { lessonNumber, rememberedLessonOrder } from '../lib/lesson-order.js';
import { SECTION_MIN_LESSONS } from '../lib/lesson-sections.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// The highest lesson number in the course today, read from the course (DR-0642).
const TOP = Math.max(...LIVING_LESSONS_MODULES.map((m) => lessonNumber(m)));

describe('on the real Learn tree: the kept pick and a short course', () => {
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
  it('Newest first puts the highest-numbered lesson on top, and the pick survives leaving and coming back (kept on the device)', () => {
    mount();
    pick(/Living Lessons from the Word/);
    choose(container.querySelector('#learn-lesson-order'), 'newest');
    expect(firstRow().getAttribute('data-lesson-id').startsWith(`ll${TOP}-`)).toBe(true);
    expect(rowNums()[0]).toBe(TOP);
    expect(rememberedLessonOrder('living-lessons')).toBe('newest');
    act(() => root.unmount());
    root = createRoot(container);
    mount();
    pick(/Living Lessons from the Word/);
    expect(container.querySelector('#learn-lesson-order').value).toBe('newest');
    expect(rowNums()[0]).toBe(TOP);
  });

  it('a short numbered course gets the same Order control, without the divisions view', () => {
    // Sovereign A.I. outgrew this example at 30 weeks (SECTION_MIN_LESSONS); the
    // example is now a course pinned UNDER the line, so it cannot outgrow its premise.
    const short = extraCourses.find((c) => /^Made in Time/.test(c.meta?.title || ''));
    expect(short, 'made-in-time is registered').toBeTruthy();
    expect(short.schedule.length).toBeLessThan(SECTION_MIN_LESSONS);
    window.localStorage.setItem('poetech.learn.lessonOrder.v1', JSON.stringify({ [short.key || short.meta.key]: 'number' }));
    mount();
    pick(/Made in Time/);
    const sel = container.querySelector('#learn-lesson-order');
    expect(sel).toBeTruthy();
    expect([...sel.querySelectorAll('option')].map((o) => o.value)).toEqual(['number', 'newest', 'title', 'title-desc', 'liked']);
    expect(container.querySelector('#learn-lesson-shelf')).toBe(null);
    expect(rowNums()[0]).toBe(1);
  });
});
