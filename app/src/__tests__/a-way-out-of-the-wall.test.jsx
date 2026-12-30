// DR-2574: whoever made a computer the wall can get out of it, at that computer. Darrell 2026-12-30: "I can't escape to get out."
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
import LeaveTheWall from '../components/wall/LeaveTheWall.jsx';
import { keepWallKey, wallKey } from '../lib/church-wall.js';

let box, root;
beforeEach(() => {
  window.localStorage.clear();
  keepWallKey('k'.repeat(64));
  db.rpc = vi.fn(async (fn) => ({
    data: fn === 'wall_asks' || fn === 'wall_now' ? { version: 1, bell: null, at: new Date().toISOString(), showing: { kind: 'welcome' }, screens: [] } : null,
  }));
});
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
  vi.useRealTimers();
});
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {});
};
const find = (words) => [...box.querySelectorAll('button')].find((b) => words.test(b.textContent));
const press = (words) => act(async () => find(words).click());
const key = (k) => act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })));
const asks = () => box.querySelector('[role=dialog]');

describe('a way out of the wall', () => {
  it('there is one before it starts', async () => {
    await show(<WallScreen />);
    await press(/^Leave the wall$/);
    expect(asks()).toBeTruthy();
  });
  it('there is one while it runs, by the mouse, and it hides again so the room never sees it', async () => {
    vi.useFakeTimers();
    await show(<WallScreen />);
    await press(/^Start the wall$/);
    await act(async () => vi.advanceTimersByTime(3000));
    expect(find(/^Leave the wall$/)).toBeFalsy();
    await act(async () => window.dispatchEvent(new Event('pointermove')));
    await press(/^Leave the wall$/);
    expect(asks()).toBeTruthy();
    await press(/^Stay on the wall$/);
    expect(asks()).toBeFalsy();
    expect(box.querySelector('[data-testid=wall-screen]')).toBeTruthy();
  });
  it('the Escape key opens it, and closes it', async () => {
    await show(<WallScreen />);
    await press(/^Start the wall$/);
    await key('Escape');
    expect(asks()).toBeTruthy();
    await key('Escape');
    expect(asks()).toBeFalsy();
  });
  it('going back keeps this the wall computer; stopping lets go of it', async () => {
    const go = vi.fn();
    await show(<LeaveTheWall home="/church" onStay={() => {}} go={go} />);
    await press(/^Go back to the church app$/);
    expect(go).toHaveBeenLastCalledWith('/church');
    expect(wallKey()).not.toBe('');
    await press(/^Stop using this computer as the wall$/);
    expect(wallKey()).toBe('');
    expect(go).toHaveBeenCalledTimes(2);
  });
  it('and it can be stopped from Video Wall on that computer', async () => {
    await show(<RunTheWall />);
    await press(/^Stop using this computer as the wall$/);
    expect(wallKey()).toBe('');
    expect(find(/^Make this computer the wall$/)).toBeTruthy();
  });
});
