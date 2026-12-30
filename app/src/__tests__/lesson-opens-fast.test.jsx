// =============================================================================
// A lesson opens fast: the list renders what is near the reader, and the
// print-only curriculum exists only while printing (DR-0652)
// =============================================================================
// Measured 2026-09-24 in Chromium at 390x844 (DR-0652): the Learn tab held
// 34,022 elements — 19,023 of them every lesson's full card, 9,919 a hidden
// print-only copy of the curriculum — and a Continue tap spent 1.5–1.75 s of
// script tearing them down. These pins hold the fix in the real Learn tree.
// The test DOM has no IntersectionObserver, so one is installed here to stand
// for the browser; without it every card renders in full (the fallback,
// pinned last).
//
// PROVEN-TO-CATCH: over the ChurchLearn before this change, the light-card and
// print pins fail (every card full, the print copy always mounted) — see the
// DR for the recorded run.
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// A stand-in IntersectionObserver the test drives by hand.
let observers = [];
class FakeIO {
  constructor(cb) { this.cb = cb; this.els = new Set(); observers.push(this); }
  observe(el) { this.els.add(el); }
  unobserve(el) { this.els.delete(el); }
  disconnect() { this.els.clear(); }
}

const extraCourses = buildCatalogCourseDescriptors();
let container, root, realIO;
beforeEach(() => {
  window.localStorage.clear();
  observers = [];
  realIO = window.IntersectionObserver;
  window.IntersectionObserver = FakeIO;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  window.IntersectionObserver = realIO;
  window.localStorage.clear();
});
// LEARN'S ALL-COURSES VIEW OPENS ON THE ONE LIST NOW (DR-1183): no course is
// open until one is chosen. Every case here is about the LESSON LIST inside a
// course, so `mount` chooses Living Lessons -- what the default used to open --
// through the picker, which is unchanged.
const mount = () => {
  act(() => root.render(createElement(ChurchLearn, {
    extraCourses, progress: {}, toggleModule: () => {}, quizState: {}, recordQuiz: () => {},
    learnLevel: 'auto', setLearnLevel: () => {}, ageBand: 'adult', setAgeBand: () => {},
  })));
  const sel = container.querySelector('#learn-course-pick');
  if (sel) {
    act(() => {
      Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set.call(sel, 'living-lessons');
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
};
const cards = () => [...container.querySelectorAll('ol > li[id^="learn-lesson-"]')];
const rows = () => [...container.querySelectorAll('[data-testid="course-lessons-first"] li[data-lesson-id]')];
const printCopy = () => container.querySelector('.hidden.print\\:block');

describe('a course page draws its lessons once (DR-2375)', () => {
  it('every lesson is a row in the one list, and no card is drawn under it', () => {
    mount();
    expect(rows().length).toBeGreaterThan(100); // Living Lessons
    expect(cards()).toHaveLength(0);
    // and a row is light: a card held hundreds of elements
    expect(rows()[0].getElementsByTagName('*').length).toBeLessThan(20);
  });
});

describe('the print-only curriculum exists only while printing', () => {
  it('absent on screen; mounted for beforeprint with every lesson; gone after afterprint', () => {
    mount();
    expect(printCopy(), 'not on screen').toBeNull();
    act(() => { window.dispatchEvent(new Event('beforeprint')); });
    const p = printCopy();
    expect(p, 'mounted for printing').toBeTruthy();
    expect(p.querySelectorAll('h2').length).toBe(rows().length);
    act(() => { window.dispatchEvent(new Event('afterprint')); });
    expect(printCopy()).toBeNull();
  });
});
