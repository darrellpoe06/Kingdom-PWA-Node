// DR-2613: with a second monitor, what goes on a screen goes to the one he chooses, and the controls stay where they are.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
import ServiceClock, { ClockWindow } from '../components/ServiceClock.jsx';
import { useMonitorChoice } from '../components/ChooseMonitor.jsx';
import { fill, letItFill, openOn, readMonitors, severalMonitors } from '../lib/monitors.js';
import { keepWallKey, WALL_WINDOW } from '../lib/church-wall.js';

const imac = { label: 'iMac', width: 2560, height: 1440, availLeft: 0, availTop: 25, availWidth: 2560, availHeight: 1415 };
const samsung = { label: 'SAMSUNG', width: 1920, height: 1080, availLeft: 2560, availTop: 0, availWidth: 1920, availHeight: 1080 };
let root, there;
const two = (screens = [imac, samsung]) => {
  Object.defineProperty(window.screen, 'isExtended', { value: true, configurable: true });
  window.getScreenDetails = vi.fn(async () => ({ screens, currentScreen: imac }));
};
const show = async (el) => {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(el));
  await act(async () => {});
};
const find = (words) => [...document.querySelectorAll('button, a')].find((b) => words.test(b.textContent));
const press = (words) => act(async () => find(words).click());
const hears = (type, more = {}) =>
  act(async () => {
    const e = new MessageEvent('message', { data: { type, ...more }, origin: window.location.origin });
    Object.defineProperty(e, 'source', { value: there });
    window.dispatchEvent(e);
  });
const chooser = () => document.querySelector('[data-testid=choose-monitor]');

beforeEach(() => {
  window.localStorage.clear();
  there = { postMessage: vi.fn() };
  window.open = vi.fn(() => there);
  db.rpc = vi.fn(async (fn) => ({
    data: /wall_asks|wall_now/.test(fn)
      ? { version: 1, bell: null, at: new Date().toISOString(), showing: { kind: 'welcome' }, screens: [] }
      : fn === 'wall_connect'
        ? 'k'.repeat(64)
        : null,
  }));
});
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
  delete window.getScreenDetails;
  delete window.screen.isExtended;
  delete Element.prototype.requestFullscreen;
  window.name = '';
  window.opener = null;
});

describe('which monitor', () => {
  it('with one monitor, or a browser that cannot tell, nothing is asked and it opens as it always has', async () => {
    expect(severalMonitors()).toBe(false);
    const here = vi.fn();
    const One = () => {
      const [send, ask] = useMonitorChoice({ what: 'it', address: '/x', name: 'x', onHere: here });
      return <button onClick={send}>go{ask}</button>;
    };
    await show(<One />);
    await press(/^go/);
    expect(here).toHaveBeenCalledTimes(1);
    expect(chooser()).toBeFalsy();
  });
  it('the wall opens over the whole of the monitor he picks, one more press fills it, and this page keeps the controls', async () => {
    two();
    keepWallKey('k'.repeat(64));
    await show(<RunTheWall />);
    await press(/^Open the wall on this computer$/);
    expect(find(/^SAMSUNG \(1920 by 1080\)$/)).toBeTruthy();
    expect(find(/^This monitor: iMac$/)).toBeTruthy();
    await press(/^SAMSUNG/);
    const [address, name, where] = window.open.mock.calls[0];
    expect(address).toMatch(/\?wall=1$/);
    expect(name).toBe(WALL_WINDOW);
    expect(where).toBe('popup,left=2560,top=0,width=1920,height=1080');
    expect(find(/^Opening/).disabled).toBe(true);
    await hears('love-corner-ready');
    await press(/^Fill SAMSUNG$/);
    expect(there.postMessage).toHaveBeenCalledWith({ type: 'love-corner-fill' }, { targetOrigin: window.location.origin, delegate: 'fullscreen' });
    await hears('love-corner-full', { ok: true });
    expect(chooser()).toBeFalsy();
    expect(document.querySelector('[data-testid=run-the-wall]')).toBeTruthy();
  });
  it('making this computer the wall asks which monitor too, and does not leave the controls', async () => {
    two();
    await show(<RunTheWall />);
    await press(/^Make this computer the wall$/);
    await act(async () => {});
    expect(chooser()).toBeTruthy();
  });
  it('the clock goes to the other monitor, with whose time it is, and still opens here when he says here', async () => {
    two();
    const io = {
      church: async () => 'i',
      readClock: async () => ({ ok: true, data: { at: new Date().toISOString(), may: true } }),
      pastClocks: async () => [],
    };
    await show(<ServiceClock io={io} segments={[{ title: 'Watch Night Message', plannedMinutes: 25 }]} />);
    await press(/^Full screen$/);
    await press(/^SAMSUNG/);
    expect(window.open.mock.calls[0][0]).toMatch(/\?clock=1&part=Watch%20Night%20Message&minutes=25$/);
    await press(/^Leave it as it is$/);
    await press(/^Full screen$/);
    await press(/^This monitor/);
    expect(document.querySelector('[data-testid=speaker-clock]')).toBeTruthy();
  });
  it('the clock in its own window is the big one, offers the same part, and Close closes the window', async () => {
    window.close = vi.fn();
    const io = {
      church: async () => 'i',
      readClock: async () => ({ ok: true, data: { at: new Date().toISOString(), may: true } }),
      pastClocks: async () => [],
      startClock: vi.fn(async () => ({ ok: true })),
    };
    await show(<ClockWindow io={io} search="?clock=1&part=Bishop%20Gwin&minutes=25" />);
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    await act(async () => [...document.querySelectorAll('[data-testid=speaker-clock] button')].find((b) => /^Start/.test(b.textContent)).click());
    expect(io.startClock).toHaveBeenCalledWith('i', 'Bishop Gwin', 25);
    await press(/^Close$/);
    expect(window.close).toHaveBeenCalled();
  });
  it('a no from the browser, or a stopped window, is said plainly, and here still works', async () => {
    two();
    window.getScreenDetails = async () => {
      throw new Error('denied');
    };
    keepWallKey('k'.repeat(64));
    await show(<RunTheWall />);
    await press(/^Open the wall on this computer$/);
    expect(chooser().textContent).toMatch(/not letting the app see your other monitors/);
    expect(find(/^This monitor$/)).toBeTruthy();
    await press(/^Cancel$/);
    two();
    window.open = () => null;
    await press(/^Open the wall on this computer$/);
    await press(/^SAMSUNG/);
    expect(chooser().textContent).toMatch(/Allow pop-ups/);
  });
  it('only the page that opened a window may fill it', async () => {
    Element.prototype.requestFullscreen = vi.fn(async () => {});
    const from = { postMessage: vi.fn() };
    window.opener = from;
    const ran = vi.fn();
    const stop = letItFill(ran);
    const say = (source, origin) => {
      const e = new MessageEvent('message', { data: { type: 'love-corner-fill' }, origin });
      Object.defineProperty(e, 'source', { value: source });
      window.dispatchEvent(e);
    };
    say({}, window.location.origin);
    say(from, 'https://elsewhere.example');
    expect(ran).not.toHaveBeenCalled();
    say(from, window.location.origin);
    expect(ran).toHaveBeenCalledTimes(1);
    expect(Element.prototype.requestFullscreen).toHaveBeenCalledTimes(1);
    stop();
  });
  it('that press starts the wall, and leaving a wall on its own monitor closes that window only', async () => {
    keepWallKey('k'.repeat(64));
    window.name = WALL_WINDOW;
    window.opener = there;
    window.close = vi.fn();
    await show(<WallScreen />);
    expect(find(/^Start the wall$/)).toBeTruthy();
    await hears('love-corner-fill');
    expect(document.querySelector('[data-testid=wall-screen]')).toBeTruthy();
    await act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    await press(/^Go back to the church app$/);
    expect(window.close).toHaveBeenCalled();
  });
  it('monitors with no name still have one, and a refused press is told', async () => {
    two([imac, { ...samsung, label: '' }]);
    expect((await readMonitors()).list.map((m) => m.name)).toEqual(['iMac', 'Monitor 2']);
    expect(openOn({ box: { left: 1, top: 2, width: 3, height: 4 } }, '/a', 'n')).toBe(there);
    there.postMessage = () => {
      throw new Error('no press');
    };
    expect(fill(there)).toBe(false);
  });
});
