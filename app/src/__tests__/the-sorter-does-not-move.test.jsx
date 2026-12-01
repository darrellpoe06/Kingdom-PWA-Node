// =============================================================================
// the sorter does not move (DR-1746)
// =============================================================================
// Darrell, 2026-12-01, on the Learn home with the Pictures/List strip and
// "Newest first" in front of him: "The top of the sorter keeps going opening the
// pictures tab above the menu sorter and below for the list which is awkward...
// fix it... asap!!!!!! It's confusing!!!!!!!!!!"
//
// WHAT IT WAS. LessonsInOrder rendered its control strip in TWO places:
// `{!picturesFirst && controls}` before the content, and `{picturesFirst &&
// controls}` after it. So in List the strip sat above the list, and in Pictures
// it sat below the grid -- the very control you press to switch jumped from one
// side of the content to the other under your finger, and in Pictures the strip
// ended the page with nothing beneath it (his second screenshot: the toggle,
// then empty dark).
//
// PROVEN TO CATCH: each case asserts the strip comes BEFORE the content it
// controls, in its own view. Restoring the split fails the Pictures case.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LearnStudioPreview from '../components/learn-studio/LearnStudioPreview.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const COURSES = learnInventory().map((c) => ({ key: c.key, meta: { ...(c.meta || {}), key: c.key }, schedule: c.lessons }));
let container, root;

beforeEach(() => {
  window.speechSynthesis = { speak() {}, cancel() {}, pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {} };
  window.SpeechSynthesisUtterance = class {};
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  try {
    window.localStorage.clear();
  } catch {
    /* no storage */
  }
});

const view = (v) => {
  try {
    window.localStorage.setItem('ls-view:lesson-view-2', v);
  } catch {
    /* no storage */
  }
};
const mount = () => act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice />));
const before = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const strip = () => {
  const t = container.querySelector('[data-testid="inorder-view"]');
  expect(t).toBeTruthy();
  return t.closest('.ls-controls') || t;
};

describe('the Pictures/List strip keeps one place', () => {
  it('THE REPORTED CASE: in Pictures the strip is ABOVE the grid, not under it', () => {
    view('pictures');
    mount();
    const grid = container.querySelector('[data-testid="inorder-pictures"]');
    expect(grid).toBeTruthy();
    expect(before(strip(), grid)).toBe(true);
  });

  it('in List the strip is above the list, exactly as before', () => {
    view('list');
    mount();
    const list = container.querySelector('.ls-inorder-list');
    expect(list).toBeTruthy();
    expect(before(strip(), list)).toBe(true);
  });

  it('the strip is rendered ONCE, so there is no second copy to jump to', () => {
    for (const v of ['pictures', 'list']) {
      view(v);
      mount();
      expect(container.querySelectorAll('[data-testid="inorder-view"]').length).toBe(1);
      act(() => root.unmount());
      container.remove();
      container = document.createElement('div');
      document.body.appendChild(container);
      root = createRoot(container);
    }
  });

  it('switching view does not move the strip across its content', () => {
    view('pictures');
    mount();
    const toggle = container.querySelector('[data-testid="inorder-view"]');
    const toList = [...toggle.querySelectorAll('button')].find((b) => /list/i.test(b.textContent));
    expect(toList).toBeTruthy();
    act(() => toList.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const list = container.querySelector('.ls-inorder-list');
    expect(list).toBeTruthy();
    expect(before(strip(), list)).toBe(true);
  });
});
