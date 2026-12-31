// DR-2529: the church's wall is run from the app. Nothing goes up until somebody says so, and a wall that loses its internet keeps
// what it has. Made-up people.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const db = vi.hoisted(() => ({ rpc: null }));
vi.mock('../lib/supabase.js', () => {
  const none = { select: () => none, eq: () => none, order: () => none, limit: async () => ({ data: [] }), maybeSingle: async () => ({ data: null }) };
  const client = { rpc: (...a) => db.rpc(...a), from: () => none };
  return { default: client, supabase: client, onAuthChange: () => () => {} };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church-1' }));
vi.mock('../lib/church-site.js', () => ({ loadChurchSite: async () => ({}) }));
vi.mock('../lib/choir-sync.js', () => ({ fetchPublicSermons: async () => [] }));
vi.mock('../components/WordPicker.jsx', () => ({ default: () => null }));

import RunTheWall from '../components/wall/RunTheWall.jsx';
import WallScreen from '../components/wall/WallScreen.jsx';
import { isThere, keepWallKey, leftUntil, nextAsk, videoAt, videoOnWall, wallAddress } from '../lib/church-wall.js';
import { CHURCH_JOBS, areaOpensTab } from '../lib/church-areas.js';

let box, root;
beforeEach(() => window.localStorage.clear());
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {});
};
const press = (words) => act(async () => [...box.querySelectorAll('button')].find((b) => words.test(b.textContent)).click());
const now = (more = {}) => ({ at: new Date().toISOString(), showing: { kind: 'welcome' }, version: 1, bell: null, screens: [], ...more });

describe('the clock of the wall', () => {
  it('says how long is left, and nothing once it is time', () => {
    expect(leftUntil(65000, 0)).toBe('1:05');
    expect(leftUntil(3729000, 0)).toBe('1:02:09');
    expect(leftUntil(1000, 1000)).toBe('');
  });
  it('joins a playing video where it should be by now, and leaves a paused one', () => {
    expect(videoAt({ playing: true, from: 10, since: 1000 }, 6000)).toBe(15);
    expect(videoAt({ playing: false, from: 10, since: 1000 }, 6000)).toBe(10);
    expect(videoAt({ playing: true, live: true, from: 10, since: 1000 }, 6000)).toBe(0);
  });
  it('asks less when nobody is running it, and does not call that gone', () => {
    expect(nextAsk(0)).toBeLessThan(nextAsk(60 * 60 * 1000));
    expect(isThere({ seen_at: new Date(0).toISOString() }, nextAsk(60 * 60 * 1000) + 5000)).toBe(true);
    expect(isThere({ seen_at: new Date(0).toISOString() }, 120000)).toBe(false);
  });
});

describe('the controls', () => {
  it('open for IT, AI and media, and for nobody without one of them', () => {
    for (const j of CHURCH_JOBS.filter((x) => ['it', 'ai', 'media'].includes(x.key))) expect(areaOpensTab('videowall', j.areas)).toBe(true);
    expect(areaOpensTab('videowall', ['write:choir'])).toBe(false);
    expect(areaOpensTab('videowall', CHURCH_JOBS.find((x) => x.key === 'office').areas)).toBe(false);
  });
  it('a choice waits in Next until it is put up', async () => {
    db.rpc = vi.fn(async (fn) => ({ data: fn === 'wall_now' ? now() : null }));
    await show(<RunTheWall />);
    await press(/^Countdown$/);
    await press(/^Use this countdown$/);
    expect(db.rpc.mock.calls.some(([fn]) => fn === 'wall_put')).toBe(false);
    await press(/^Put it on the wall$/);
    const put = db.rpc.mock.calls.find(([fn]) => fn === 'wall_put');
    expect(put[1].p_scene.kind).toBe('countdown');
  });
  it('says so when it did not go up', async () => {
    db.rpc = vi.fn(async (fn) => (fn === 'wall_now' ? { data: now() } : { error: { code: '500' } }));
    await show(<RunTheWall />);
    await press(/^Black now$/);
    expect(box.querySelector('[role=alert]').textContent).toMatch(/did not go up/);
  });
  it('somebody it is not open to sees no button', async () => {
    db.rpc = vi.fn(async () => ({ data: null }));
    await show(<RunTheWall />);
    expect(box.querySelector('button')).toBeNull();
  });
});

describe('the wall itself', () => {
  it('keeps what is up when the internet goes', async () => {
    keepWallKey('k'.repeat(64));
    db.rpc = vi.fn(async () => ({ data: now({ showing: { kind: 'words', title: 'Glad you came', body: '' } }) }));
    await show(<WallScreen />);
    await press(/^Start the wall$/);
    expect(box.textContent).toMatch(/Glad you came/);
    act(() => root.unmount());
    box.remove();
    db.rpc = vi.fn(async () => ({ error: { code: '' } }));
    await show(<WallScreen />);
    await press(/^Start the wall$/);
    expect(box.textContent).toMatch(/Glad you came/);
  });
  it('a computer nobody made the wall says so, and so does one taken off', async () => {
    await show(<WallScreen />);
    expect(box.textContent).toMatch(/not the wall yet/);
    act(() => root.unmount());
    box.remove();
    keepWallKey('k'.repeat(64));
    db.rpc = vi.fn(async () => ({ data: null }));
    await show(<WallScreen />);
    expect(box.textContent).toMatch(/taken off the wall/);
    expect(wallAddress({ origin: 'https://x' })).toBe('https://x/lovecorner/app/?wall=1');
  });
});

describe('a video plays where the person at the controls is, and nothing is claimed for the wall', () => {
  const film = { kind: 'video', video: 'abcdefghijk', title: 'A message', playing: true, from: 0, since: Date.now(), volume: 100 };
  it('the phone plays the video itself, with no sound until it is asked for, and a pause never starts it over', async () => {
    const { default: WallPreview } = await import('../components/wall/WallPreview.jsx');
    const box = document.createElement('div');
    document.body.appendChild(box);
    const r = createRoot(box);
    await act(async () => r.render(<WallPreview scene={film} label="On the wall now" />));
    const frame = box.querySelector('iframe');
    expect(frame.src).toContain('/embed/abcdefghijk?autoplay=1&mute=1');
    const src = frame.src;
    await act(async () => r.render(<WallPreview scene={{ ...film, playing: false, from: 40 }} label="On the wall now" />));
    await act(async () => [...box.querySelectorAll('button')].find((b) => /Hear it on this phone/.test(b.textContent)).click());
    expect(box.querySelector('iframe')).toBe(frame);
    expect(frame.src).toBe(src);
    await act(async () => window.dispatchEvent(new MessageEvent('message', { source: frame.contentWindow, data: JSON.stringify({ event: 'onError', info: 150 }) })));
    expect(box.querySelector('[role=alert]').textContent).toMatch(/does not let this video play outside YouTube/);
    await act(async () => r.render(<WallPreview look scene={{ kind: 'video', video: 'bbbbbbbbbbb' }} label="Next" />));
    expect(box.querySelector('iframe').src).toContain('autoplay=0&controls=1');
    expect(box.querySelector('[role=alert]')).toBeNull();
    await act(async () => r.unmount());
  });
  it('says playing only when the wall computer said so, about this video', () => {
    const says = (x) => videoOnWall(film, { says: { sound: true, v: film.video, ...x } });
    expect(videoOnWall(film, null).words).toMatch(/not on, so nobody at church is seeing this/);
    expect(says({ state: 1 })).toEqual({ ok: true, words: 'Playing on the wall.' });
    expect(says({ state: 1, v: 'another' }).ok).toBe(false);
    expect(says({ state: -1 }).words).toMatch(/has not started to play/);
    expect(says({ sound: false }).words).toMatch(/press Start the wall/);
    expect(says({ trouble: 100 }).words).toMatch(/taken down/);
  });
});
