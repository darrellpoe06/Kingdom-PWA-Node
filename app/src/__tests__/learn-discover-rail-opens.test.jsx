// @vitest-environment jsdom
// =============================================================================
// A lesson row opens to show all of it (DR-1732)
// =============================================================================
// Darrell 2026-12-01: "How can we see all options slinding to the right?!!!!! It
// should be open to view all when we want!!!!!!!!!!!!!!!!!!" and "60 of 258?!!!!!!"
// Copy and behavior are tested together: the control that says "View all N" is
// pressed, and N cards are counted in a grid that no longer slides.
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import LearnDiscover from '../components/learn-discover/LearnDiscover.jsx';
import Rail from '../components/learn-discover/Rail.jsx';
import { CATEGORIES, categoryMembers } from '../lib/learn-discover-categories.js';
import INDEX from '../lib/learn-discover-index.json';
import { prepareIndex } from '../lib/learn-discover-search.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const kjv = { name: 'Matthew', chapters: Array.from({ length: 30 }, () => Array.from({ length: 60 }, (_, i) => `verse ${i + 1}`)) };
const getBook = async () => kjv;

let root = null;
let host = null;
beforeEach(() => window.localStorage.clear());
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host && host.parentNode) host.parentNode.removeChild(host);
  root = null;
  host = null;
});
async function render(el) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(el);
  });
  await act(async () => {
    await Promise.resolve();
  });
}
const page = () => render(createElement(LearnDiscover, { richLists: false, getBook, places: [], now: new Date(2026, 10, 26) }));
const $ = (sel) => host.querySelector(sel);
const press = (el) => act(async () => el.click());
const cards = (n) => Array.from({ length: n }, (_, i) => createElement('span', { key: i, className: 'card' }, i));

describe('a row of lessons', () => {
  it('slides by default and says how many it holds', async () => {
    await render(createElement(Rail, null, cards(7)));
    expect($('.ld-rail').className).toBe('ld-rail');
    expect($('[data-testid=ld-rail-toggle]').textContent).toContain('View all 7');
    expect($('[data-testid=ld-rail-toggle]').getAttribute('aria-expanded')).toBe('false');
  });

  it('PROVEN-TO-CATCH: pressing View all lays every card in the wrapping grid, and Slide puts the strip back', async () => {
    await render(createElement(Rail, null, cards(7)));
    await press($('[data-testid=ld-rail-toggle]'));
    expect($('.ld-rail').classList.contains('ld-rail-all')).toBe(true);
    expect(host.querySelectorAll('.ld-rail-all .card').length).toBe(7);
    expect($('[data-testid=ld-rail-toggle]').textContent).toContain('Slide');
    await press($('[data-testid=ld-rail-toggle]'));
    expect($('.ld-rail').classList.contains('ld-rail-all')).toBe(false);
  });

  it('remembers the open view for the next row and the next visit', async () => {
    await render(createElement(Rail, null, cards(5)));
    await press($('[data-testid=ld-rail-toggle]'));
    act(() => root.unmount());
    host.remove();
    await render(createElement(Rail, null, cards(4)));
    expect($('.ld-rail').classList.contains('ld-rail-all')).toBe(true);
  });

  it('a row of one or two cards carries no control', async () => {
    await render(createElement(Rail, null, cards(2)));
    expect($('[data-testid=ld-rail-toggle]')).toBeNull();
  });
});

describe('a topic shelf does not hold lessons back', () => {
  const members = categoryMembers(prepareIndex(INDEX));
  const big = CATEGORIES.map((c) => ({ id: c.id, n: members.get(c.id).lessonIds.length })).sort((a, b) => b.n - a.n)[0];

  it('the real curriculum has a topic larger than one page of twelve', () => {
    expect(big.n).toBeGreaterThan(12);
  });

  it('View all names the whole topic and one press draws every lesson in it', async () => {
    await page();
    await press($(`[data-testid=ld-category][data-cat=${big.id}]`));
    const shelf = $('[data-testid=ld-category-shelf]');
    const drawn = () => shelf.querySelectorAll('.ld-rail .ld-card').length;
    const total = Number(shelf.querySelector('.ld-small').textContent.split(' of ')[1]);
    expect(drawn()).toBe(12);
    expect(shelf.querySelector('[data-testid=ld-rail-toggle]').textContent).toContain(`View all ${total}`);
    await press(shelf.querySelector('[data-testid=ld-rail-toggle]'));
    expect(drawn()).toBe(total);
    expect(shelf.querySelector('.ld-rail').classList.contains('ld-rail-all')).toBe(true);
    expect(shelf.querySelector('.ld-small').textContent).toBe(`${total} of ${total}`);
    expect(shelf.querySelector('[data-testid=ld-category-all]')).toBeNull();
  });

  it('Show all draws every lesson without changing the sliding view', async () => {
    await page();
    await press($(`[data-testid=ld-category][data-cat=${big.id}]`));
    const shelf = $('[data-testid=ld-category-shelf]');
    const total = Number(shelf.querySelector('.ld-small').textContent.split(' of ')[1]);
    expect(shelf.querySelector('[data-testid=ld-category-all]').textContent).toContain(`Show all ${total}`);
    await press(shelf.querySelector('[data-testid=ld-category-all]'));
    expect(shelf.querySelectorAll('.ld-rail .ld-card').length).toBe(total);
    expect(shelf.querySelector('.ld-rail').classList.contains('ld-rail-all')).toBe(false);
  });
});
