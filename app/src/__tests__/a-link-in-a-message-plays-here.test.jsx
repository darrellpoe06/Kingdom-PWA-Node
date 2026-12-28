// @vitest-environment jsdom
// Darrell, 2026-12-28: when a message holds a link, everyone plays the video inside the app (DR-2484).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { readdirSync, readFileSync } from 'node:fs';
import { partsOf, playsHere } from '../lib/message-links.js';
import MessageWords from '../components/MessageWords.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  box?.remove();
  root = null;
});
const show = (text) => {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(createElement(MessageWords, { text })));
};
const ID = 'abcdefghijk';

describe('the words of a message', () => {
  it('come back exactly as written, whatever they hold', () => {
    for (const s of ['', 'No link', `See https://youtu.be/${ID}. Then call me`, `(https://example.com/a) and https://example.com/b_(c)!`, 'a\nb <b>x</b>'])
      expect(
        partsOf(s)
          .map((p) => p.words ?? p.url)
          .join('')
      ).toBe(s);
  });
  it('a full stop after a link is not part of it', () => {
    expect(partsOf('Look: https://example.com/page.').find((p) => p.url).url).toBe('https://example.com/page');
  });
  it('only http and https are links', () => {
    expect(partsOf('javascript:alert(1) data:text/html,x file:///etc').some((p) => p.url)).toBe(false);
  });
});

describe('what plays here', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?t=30`,
    `https://youtube.com/shorts/${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `https://m.youtube.com/watch?app=x&v=${ID}`,
  ])('%s', (u) => {
    expect(playsHere(u).src).toContain(`https://www.youtube-nocookie.com/embed/${ID}?`);
  });
  it('a video file on the web, over https only', () => {
    expect(playsHere('https://example.com/tour.mp4?x=1')).toEqual({ kind: 'file', src: 'https://example.com/tour.mp4?x=1' });
    expect(playsHere('http://example.com/tour.mp4')).toBeNull();
  });
  it('PROVEN TO CATCH: a look-alike address is a link and never a player', () => {
    expect(playsHere(`https://youtube.com.evil.example/watch?v=${ID}`)).toBeNull();
    expect(playsHere(`https://notyoutube.com/watch?v=${ID}`)).toBeNull();
    expect(playsHere('https://example.com/page')).toBeNull();
  });
});

describe('on the screen', () => {
  it('nothing loads until it is tapped, then it plays in place, and closes', () => {
    show(`Watch this https://youtu.be/${ID}`);
    expect(box.querySelector('iframe')).toBeNull();
    act(() => box.querySelector('[data-testid="message-play"]').click());
    expect(box.querySelector('iframe').getAttribute('src')).toContain(`/embed/${ID}`);
    act(() => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Close the video').click());
    expect(box.querySelector('iframe')).toBeNull();
  });
  it('a link that cannot play opens outside, and is not followed as ours', () => {
    show('https://example.com/list');
    expect(box.querySelector('a').getAttribute('rel')).toContain('noopener');
    expect(box.querySelector('[data-testid="message-play"]')).toBeNull();
  });
  it('the site is allowed to show the player it uses', () => {
    expect(readFileSync('public/_headers', 'utf8')).toMatch(/frame-src[^;]*https:\/\/www\.youtube-nocookie\.com/);
  });
  it('every place that shows a message shows it this way', () => {
    const bare = [];
    for (const dir of ['src/components', 'src/modules/properties'])
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.jsx')))
        if (/\{m\.body\}/.test(readFileSync(`${dir}/${f}`, 'utf8').replace(/text=\{m\.body\}/g, ''))) bare.push(f);
    expect(bare).toEqual([]);
  });
});
