// The Word's list has a tidy head, and nothing is missing from it (Darrell 2026-12-27: no unnecessary
// things on the page, and no lost function). Every control of the full head is one tap away in the fold.
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import RecordsLog from '../components/RecordsLog.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ITEMS = [
  { id: 'a', d: '2026-12-16', t: 'If not now, when?', who: 'Bishop Gwin', k: 'Wednesday' },
  { id: 'b', d: '2026-11-08', t: 'I can do all things', who: 'Bishop Gwin', k: 'Sunday' },
  { id: 'c', d: '2025-08-30', t: 'Equipped to win', who: 'Pastor McCray', k: 'Sunday' },
];
const FACETS = [
  { key: 'speaker', label: 'speakers', one: 'preacher', getValue: (x) => x.who },
  { key: 'type', label: 'services', one: 'service', getValue: (x) => x.k },
];
let host;
let root;
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
const draw = (tidy) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() =>
    root.render(
      <RecordsLog
        tidy={tidy}
        items={ITEMS}
        getDate={(x) => x.d}
        getText={(x) => x.t}
        renderRow={(x) => <p>{x.t}</p>}
        facets={FACETS}
        countNoun="message"
        defaultPeriod="all"
        openNewestOnly
        yearIndex
        about={{ what: 'What it is' }}
        moreHead={<p>Who preaches</p>}
      />
    )
  );
};
const controls = () =>
  [...host.querySelectorAll('button, input')]
    .map((e) => e.getAttribute('aria-label') || e.textContent.trim())
    .filter((x) => !/Filter by|Showing:|Show all/.test(x))
    .sort();
const tap = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const button = (t) => [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === t);

describe('the tidy head', () => {
  it('holds every control the full head has, once the fold is open', () => {
    draw(false);
    const full = controls();
    act(() => root.unmount());
    host.remove();
    draw(true);
    expect(controls().length).toBeLessThan(full.length);
    tap(host.querySelector('[data-testid="records-more"]'));
    expect(controls()).toEqual(full);
    expect(host.textContent).toContain('Who preaches');
  });
  it('starts with search and the years, and the fold says what is on and undoes it', () => {
    draw(true);
    expect(host.querySelector('input[type="search"]')).toBeTruthy();
    expect(host.textContent).toContain('2025');
    const more = host.querySelector('[data-testid="records-more"]');
    expect(more.textContent).toContain('Filter by date, preacher, service');
    tap(more);
    tap(button('Pastor McCray'));
    tap(more);
    expect(more.textContent).toContain('Showing: Pastor McCray');
    expect(host.textContent).toContain('1 of 3 messages');
    tap(button('Show all'));
    expect(host.textContent).toContain('3 of 3 messages');
  });
});
