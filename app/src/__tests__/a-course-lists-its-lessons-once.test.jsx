// @vitest-environment jsdom
// =============================================================================
// A course lists its lessons once, and the list has an end (DR-2375)
// =============================================================================
// Darrell, 2026-12-25: "a scroll of death forever down, instead of it just being like an
// end to where it is... this is what you should be analyzing, so workflows don't show up
// looking crazy". Courses of the real catalog are opened the way a person opens them, and
// the page is read back.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';
import { openLessonsArea } from './helpers/learn-areas.js';

vi.setConfig({ testTimeout: 60000 });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

const CATALOG = buildCatalogCourseDescriptors();
const keyOf = (c) => c.key || c.meta.key;
const rowsOf = (c) => c.schedule || [];
let root = null;
let box;
afterEach(() => {
  if (root) {
    act(() => root.unmount());
    box.remove();
  }
  root = null;
  localStorage.clear();
});

const openCourse = (key, props = {}) => {
  localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() =>
    root.render(
      createElement(ChurchLearn, {
        extraCourses: CATALOG,
        progress: {},
        toggleModule: () => {},
        quizState: {},
        recordQuiz: () => {},
        learnLevel: 'auto',
        setLearnLevel: () => {},
        ageBand: 'adult',
        setAgeBand: () => {},
        ...props,
      })
    )
  );
  openLessonsArea(box);
  const pick = box.querySelector('#learn-course-pick');
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(pick, key);
    pick.dispatchEvent(new Event('change', { bubbles: true }));
  });
};
const tid = (id) => box.querySelector(`[data-testid="${id}"]`);
const rows = () => [...box.querySelectorAll('[data-testid="course-lessons-first"] li[data-lesson-id]')].map((x) => x.getAttribute('data-lesson-id'));

const long = CATALOG.filter((c) => rowsOf(c).length > 4);
const look = [CATALOG.find((c) => keyOf(c) === 'living-lessons'), ...long.filter((c) => keyOf(c) !== 'living-lessons').slice(0, 4)];

describe('a course page', () => {
  it('there are long courses to look at', () => {
    expect(long.length).toBeGreaterThan(10);
    expect(look[0]).toBeTruthy();
  });

  for (const c of look) {
    it(`${keyOf(c)}: the lessons are listed once, the list ends, and the rest is one tap away`, () => {
      openCourse(keyOf(c));
      expect(box.querySelectorAll('[data-testid="course-lessons-first"]')).toHaveLength(1);
      expect(box.querySelectorAll('[id^="learn-lesson-"][id$="find"], li[id^="learn-lesson-"]'), 'the lessons are drawn again under the list').toHaveLength(0);
      const listed = rows();
      expect(new Set(listed).size, 'a lesson is in the list twice').toBe(listed.length);
      const about = tid('about-course');
      expect(about.getAttribute('aria-expanded')).toBe('false');
      const facts = tid('course-duration');
      if (facts) expect(facts.closest('.hidden'), 'the course facts are spread under the list').toBeTruthy();
      act(() => about.click());
      expect(about.getAttribute('aria-expanded')).toBe('true');
      if (facts) expect(tid('course-duration').closest('.hidden')).toBeNull();
      expect(tid('course-overview-play'), 'the overview went away').toBeTruthy();
      expect(box.querySelectorAll('li[id^="learn-lesson-"]')).toHaveLength(0);
    });
  }

  it('About this course is reached from the top of the list too, and the bar counts this course', () => {
    openCourse('living-lessons');
    act(() => tid('about-course-top').click());
    expect(tid('about-course').getAttribute('aria-expanded')).toBe('true');
    expect(tid('lessons-bar').textContent).toContain(`${rowsOf(look[0]).length} lessons`);
  });

  it('one count of lessons on one page: the progress bar counts the lessons listed', () => {
    openCourse('living-lessons');
    act(() => tid('about-course').click());
    const total = rowsOf(look[0]).length;
    expect(box.textContent).toContain(`0 of ${total} · 0%`);
  });
});
