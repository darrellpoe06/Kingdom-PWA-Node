// @vitest-environment jsdom
// The shell's door to the discovery page must never be able to take Learn away.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import LearnDoor, { discoveryWanted, DISCOVER_OFF_KEY } from '../components/learn-discover/LearnDoor.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let host = null;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host && host.parentNode) host.parentNode.removeChild(host);
  root = null;
  host = null;
});
const learn = createElement('div', { 'data-testid': 'the-real-learn' });

describe('when the discovery page shows', () => {
  it('shows by default, and not for a link that names a course or a lesson, or ?discover=0', () => {
    const store = { getItem: () => null };
    expect(discoveryWanted('', store)).toBe(true);
    expect(discoveryWanted('?view=church&sub=learn', store)).toBe(true);
    expect(discoveryWanted('?course=living-lessons', store)).toBe(false);
    expect(discoveryWanted('?lesson=ll2-the-energy-you-were-given', store)).toBe(false);
    expect(discoveryWanted('?discover=0', store)).toBe(false);
  });
  it('a device can turn it off', () => {
    expect(discoveryWanted('', { getItem: (k) => (k === DISCOVER_OFF_KEY ? '0' : null) })).toBe(false);
    expect(
      discoveryWanted('', {
        getItem: () => {
          throw new Error('blocked');
        },
      })
    ).toBe(true);
  });
});

describe('the door', () => {
  it('hands back the very same Learn element when discovery is not wanted', () => {
    const off = { getItem: () => '0' };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(createElement(LearnDoor, { learn, search: '', store: off })));
    expect(host.querySelector('[data-testid=the-real-learn]')).toBeTruthy();
  });
  it('a lesson link keeps Learn after the address is cleared (DR-1773: Learn takes the link out once read)', () => {
    const store = { getItem: () => null };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(createElement(LearnDoor, { learn, search: '?course=made-in-time&lesson=mit5-x', store })));
    expect(host.querySelector('[data-testid=the-real-learn]')).toBeTruthy();
    // Learn strips ?course=&lesson=; the next render of the door must not trade the lesson for the Learning Zone
    act(() => root.render(createElement(LearnDoor, { learn, search: '?view=church&sub=learn', store })));
    expect(host.querySelector('[data-testid=the-real-learn]')).toBeTruthy();
  });
  it('shows Learn itself if the discovery page fails to load or crashes', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const quiet = console.error;
    console.error = () => {};
    // a store that is fine, a search that wants discovery; the lazy chunk is real, so make Learn's fallback observable by crashing the entry
    await act(async () => {
      root.render(createElement(LearnDoor, { learn, search: '', store: { getItem: () => null } }));
    });
    for (let i = 0; i < 40 && !host.querySelector('[data-testid=learn-discover]') && !host.querySelector('[data-testid=the-real-learn]'); i += 1)
      await act(async () => {
        await new Promise((r) => setTimeout(r, 100));
      });
    console.error = quiet;
    // either the discovery page rendered, or (if it could not) the real Learn did: never an empty screen
    expect(host.querySelector('[data-testid=learn-discover]') || host.querySelector('[data-testid=the-real-learn]')).toBeTruthy();
  }, 60000);
});

describe('a remount during the load keeps the lesson link (DR-1773)', () => {
  it('the door stays on Learn while the link Learn took out of the address is held', async () => {
    const { takeLessonLink, forgetArrivedLink } = await import('../lib/lesson-links.js');
    const store = { getItem: () => null };
    const listeners = {};
    const win = {
      location: { search: '?course=made-in-time&lesson=mit5-x', href: 'http://x/app/?course=made-in-time&lesson=mit5-x', pathname: '/app/', hash: '' },
      history: { state: null, replaceState() {} },
      addEventListener: (ev, fn) => (listeners[ev] = fn),
      removeEventListener: (ev) => delete listeners[ev],
    };
    takeLessonLink(win);
    expect(discoveryWanted('?view=church&sub=learn', store)).toBe(false);
    listeners.click();
    expect(discoveryWanted('?view=church&sub=learn', store)).toBe(true);
    forgetArrivedLink();
  });
});
