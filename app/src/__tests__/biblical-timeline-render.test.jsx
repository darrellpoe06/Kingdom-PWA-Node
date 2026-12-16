// Render smoke test for the interactive Timeline surface. It mounts only on a
// button reveal inside the L30 lesson, so the catalog render test does not
// exercise it -- this proves it renders the real spine (epochs, the "you are
// here" marker, Scripture, and a real lesson title) without crashing.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import BiblicalTimeline from '../components/BiblicalTimeline.jsx';
import { currentEpoch } from '../lib/biblical-timeline.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container, root;
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('BiblicalTimeline — renders the spine', () => {
  it('mounts and shows the title, the you-are-here epoch, and opens it by default', () => {
    act(() => root.render(createElement(BiblicalTimeline)));
    const txt = container.textContent;
    expect(txt).toContain('The Whole Story');
    expect(txt).toContain('You are here');
    // the current epoch is open by default -> its Scripture (church-age anchors) shows
    expect(currentEpoch().id).toBe('church-age');
    expect(txt).toContain('Acts 2:5-6');
    // real lesson TITLES resolve under the open (church-age) epoch, not raw ids
    expect(txt).toContain('Prove All Things');
    expect(txt).toContain('Seasoned with Salt');
    expect(txt).not.toContain('ll28-');
  });

  it('renders all three phase headings', () => {
    act(() => root.render(createElement(BiblicalTimeline)));
    const txt = container.textContent;
    expect(txt).toContain('Before Time');
    expect(txt).toContain('During Time');
    expect(txt).toContain('The End of Time');
  });

  it('shows the older books under the time they tell of, and Jubilees’ count beside the Word’s (DR-1944)', () => {
    act(() => root.render(createElement(BiblicalTimeline)));
    const count = container.querySelector('[data-testid="timeline-jubilees-count"]').textContent;
    expect(count).toContain('The flood: the Word 1656 (Genesis 7:6) · Jubilees 1308 (5:23) · 348 fewer in Jubilees');
    expect(count).toContain('Seth born: the Word 130 (Genesis 5:3) · Jubilees 130 (4:7) · the same');
    expect(container.querySelector('[data-testid="timeline-jubilees-why"]').textContent).toContain('cannot both be right');
    expect(49 * 49 + 7 + 2 + 40).toBe(2450); // Jubilees 50:4: forty-nine jubilees, one week, two years, forty to come
    const flood = [...container.querySelectorAll('button[aria-expanded]')].find((b) => /flood|Noah|Genesis 6/i.test(b.textContent));
    act(() => flood.click());
    const block = container.querySelector('[data-testid="timeline-older-books"]').textContent;
    expect(block).toContain('not the 66');
    expect(block).toContain('Mount Hermon');
    expect(block).toContain('Jude 1:14-15');
    // DR-1945: each older book is a real link to the Scripture room, and the tap names the book
    const link = container.querySelector('[data-older-link="1Enoch"]');
    expect(link.getAttribute('href')).toMatch(/view=church.*sub=scripture/);
    link.addEventListener('click', (ev) => ev.preventDefault());
    act(() => link.click());
    expect(window.sessionStorage.getItem('poetech.older.openBook')).toBe('1Enoch');
    window.sessionStorage.removeItem('poetech.older.openBook');
  });
});
