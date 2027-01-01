// @vitest-environment jsdom
// DR-2643 — a link to a video plays in the app; nothing else about a link changes.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import FloatingPlayer from '../components/FloatingPlayer.jsx';
import { playerFor } from '../lib/video-links.js';
import { resetFloating } from '../lib/floating-player.js';

const MONTH = 'https://youtube.com/playlist?list=PLyyRccMGMVLEEooCwx7hvue1KWFjhIrXz&si=x';
const OURS = 'UU821pJh7YR5llBNnWUJj-ZA';

describe('what plays', () => {
  it.each([
    ['https://www.youtube.com/watch?v=Dk2lzZQHmrY&t=90', /embed\/Dk2lzZQHmrY\?.*start=90/],
    ['https://youtu.be/t5mr1YIVMHg', /embed\/t5mr1YIVMHg/],
    ['https://youtube.com/live/PP1NY2Rys_E?feature=share', /embed\/PP1NY2Rys_E/],
    [MONTH, /videoseries\?list=PLyyRccMGMVLEEooCwx7hvue1KWFjhIrXz/],
    ['https://www.youtube.com/@TheLoveCorner', new RegExp(`list=${OURS}`)],
    ['https://www.youtube.com/channel/UC821pJh7YR5llBNnWUJj-ZA', new RegExp(`list=${OURS}`)],
  ])('%s', (href, src) => expect(playerFor(href)).toMatch(src));
  it.each(['https://www.youtube.com/@somebodyelse', 'https://example.com/watch?v=Dk2lzZQHmrY', 'tel:2175550100', 'nothing'])('%s is left alone', (href) =>
    expect(playerFor(href)).toBeNull()
  );
});

describe('a tap', () => {
  let host, root, left;
  const q = (s) => host.querySelector(s);
  const note = (e) => {
    left = !e.defaultPrevented;
    e.preventDefault();
  };
  beforeEach(async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    resetFloating();
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    await act(async () =>
      root.render(
        <>
          <a id="month" href={MONTH} target="_blank" rel="noreferrer">
            April 2026
          </a>
          <a id="site" href="https://example.com/">
            A page
          </a>
          <FloatingPlayer />
        </>
      )
    );
    window.addEventListener('click', note);
  });
  afterEach(() => {
    window.removeEventListener('click', note);
    act(() => root.unmount());
    host.remove();
  });
  const tap = (s, more) => act(async () => q(s).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...more })));
  it('on a month plays that month here, large, by its name, and it can be made small or closed', async () => {
    await tap('#month');
    expect(left).toBe(false);
    expect(q('iframe').title).toBe('April 2026');
    const src = q('iframe').src;
    const say = (w) => [...host.querySelectorAll('button')].find((b) => b.textContent.trim() === w);
    await act(async () => say('Smaller').click());
    expect(q('iframe').src).toBe(src);
    await act(async () => say('Larger').click());
    await act(async () => say('Close').click());
    expect(q('iframe')).toBeNull();
  });
  it('on any other link goes where it goes, and so does one opened in a new tab on purpose', async () => {
    await tap('#site');
    expect(left).toBe(true);
    await tap('#month', { ctrlKey: true });
    expect(left).toBe(true);
    expect(q('iframe')).toBeNull();
  });
});
