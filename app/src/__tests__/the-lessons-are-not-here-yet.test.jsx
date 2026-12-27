// @vitest-environment jsdom
// A part of a screen that needs the lesson books, on a phone that does not have them and has no signal (DR-2459): it says so
// in its own place, the rest of the screen stays, and it opens by itself when the signal returns.
import { describe, it, expect, afterEach } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import whenOpened from '../components/WhenOpened.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
const show = async (...parts) => {
  const box = document.createElement('div');
  root = createRoot(box);
  await act(async () => root.render(createElement('main', null, createElement('p', null, 'The rest of the screen'), ...parts)));
  return box;
};
afterEach(async () => act(async () => root.unmount()));

describe('a part that loads when it is opened', () => {
  it('says the lessons are not here, keeps the screen, and opens when the signal returns', async () => {
    let signal = false;
    let asked = 0;
    const Part = whenOpened(async () => {
      asked += 1;
      if (!signal) throw new TypeError('Failed to fetch dynamically imported module');
      return { default: ({ who }) => createElement('b', null, `Lessons for ${who}`) };
    }, 'Opening…');
    const box = await show(createElement(Part, { who: 'Ruth' }));
    expect(box.textContent).toMatch(/The rest of the screen.*not on this phone yet/);
    await act(async () => box.querySelector('button').click());
    expect(asked).toBe(2);
    expect(box.textContent).toMatch(/not on this phone yet/);
    signal = true;
    await act(async () => window.dispatchEvent(new Event('online')));
    expect(box.textContent).toBe('The rest of the screenLessons for Ruth');
  });

  it('shows at once the second time', async () => {
    const Part = whenOpened(async () => ({ default: () => createElement('b', null, 'Here') }), 'Opening…');
    await show(createElement(Part));
    await act(async () => root.unmount());
    const box = document.createElement('div');
    root = createRoot(box);
    act(() => root.render(createElement(Part)));
    expect(box.textContent).toBe('Here');
  });
});
