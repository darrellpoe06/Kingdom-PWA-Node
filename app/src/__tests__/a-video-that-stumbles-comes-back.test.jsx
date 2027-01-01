// @vitest-environment jsdom
// DR-2646 — New Year's Day, 11:00 AM: YouTube did not answer for a moment. The app said "Part 3" and showed a gray box.
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import VideoSkip, { ANSWER_MS } from '../components/VideoSkip.jsx';
import { foldTwins } from '../lib/youtube-feed.js';
import { playerOrigin } from '../lib/youtube-embed-control.js';
import { askOne, withStates } from '../../functions/api/church-recent.js';

const SRC = 'https://www.youtube.com/embed/aaaaaaaaaaa?enablejsapi=1';
function Player({ src = SRC }) {
  const ref = useRef(null);
  return (
    <>
      <iframe ref={ref} src={src} title="v" />
      <VideoSkip frameRef={ref} src={src} />
    </>
  );
}
describe('a player that does not answer', () => {
  let host, root;
  const show = (el) => act(async () => root.render(el));
  const loaded = () => act(async () => host.querySelector('iframe').dispatchEvent(new Event('load')));
  const wait = (ms) => act(async () => vi.advanceTimersByTime(ms));
  const says = () => host.querySelector('[role="status"]');
  const answer = (origin = 'https://www.youtube.com') =>
    act(async () =>
      window.dispatchEvent(new MessageEvent('message', { origin, source: host.querySelector('iframe').contentWindow, data: '{"event":"initialDelivery"}' }))
    );
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.useRealTimers();
  });
  it('is asked for again by itself once, then there is a button', async () => {
    await show(<Player />);
    await wait(60000);
    expect(says()).toBeNull(); // a frame still down the page has not loaded, and is not judged
    await loaded();
    await wait(ANSWER_MS);
    expect(says()).toBeNull();
    await loaded();
    await wait(ANSWER_MS);
    expect(says().textContent).toContain('YouTube did not send this video.');
    await act(async () => says().querySelector('button').click());
    expect(says()).toBeNull();
    await loaded();
    await answer();
    await wait(ANSWER_MS);
    expect(says()).toBeNull();
  });
  it('one that answers is left alone, from either YouTube address', async () => {
    const other = SRC.replace('youtube.com', 'youtube-nocookie.com');
    expect(playerOrigin(other)).toBe('https://www.youtube-nocookie.com');
    await show(<Player src={other} />);
    await loaded();
    await answer('https://www.youtube-nocookie.com');
    await wait(ANSWER_MS * 3);
    expect(says()).toBeNull();
  });
  it('one never asked to answer is not judged', async () => {
    await show(<Player src={SRC.replace('?enablejsapi=1', '')} />);
    for (let i = 0; i < 3; i += 1) {
      await loaded();
      await wait(ANSWER_MS);
    }
    expect(says()).toBeNull();
  });
});

describe('what YouTube said is remembered', () => {
  const memory = () => {
    const m = new Map();
    return { match: async (r) => m.get(r.url)?.clone(), put: async (r, x) => void m.set(r.url, x) };
  };
  const DONE = { state: 'ended', start: 's', end: 'e', seconds: 5 };
  it('an ended one is asked about once; a miss is asked again at once; one still waiting is asked every time', async () => {
    const box = memory();
    const ask = vi.fn().mockResolvedValueOnce(null).mockResolvedValue(DONE);
    expect(await askOne('aaaaaaaaaaa', { memory: box, ask })).toEqual(DONE);
    expect(await askOne('aaaaaaaaaaa', { memory: box, ask })).toEqual(DONE);
    expect(ask).toHaveBeenCalledTimes(2);
    const wait = vi.fn(async () => ({ state: 'waiting', seconds: 0 }));
    await askOne('bbbbbbbbbbb', { memory: box, ask: wait });
    await askOne('bbbbbbbbbbb', { memory: box, ask: wait });
    expect(wait).toHaveBeenCalledTimes(2);
  });
  it('a feed with a miss in it is held seconds, not minutes', async () => {
    const at = '2027-01-01T05:00:00Z';
    const xml = `<feed ><entry><yt:videoId>aaaaaaaaaaa</yt:videoId><published>${at}</published></entry></feed>`;
    const now = Date.parse('2027-01-01T17:00:00Z');
    expect((await withStates(xml, { now, ask: async () => null })).hold).toBe(15);
    expect((await withStates(xml, { now, ask: async () => ({ ...DONE, end: at }) })).hold).toBe(300);
  });
  it('no part is numbered while one of them is not known', () => {
    const v = (videoId, h, more) => ({ videoId, title: 'Eve', published: `2027-01-01T0${h}:00:00Z`, views: 50, ...more });
    const known = (h) => ({ state: 'ended', startedAt: `2027-01-01T0${h}:00:00Z`, endedAt: 'x', seconds: 900 });
    expect(foldTwins([v('c', 5, known(5)), v('b', 4), v('a', 3, known(3))]).some((x) => x.part)).toBe(false);
    expect(foldTwins([v('c', 5, known(5)), v('a', 3, known(3))]).map((x) => x.part)).toEqual([2, 1]);
  });
});
