// @vitest-environment jsdom
// DR-2570. Darrell 2026-12-30: "A countdown to the beginning of service in every service"; "a counter for the speakers"; "I don't want it to
// be distracting... the time it is, and also a timer... a key performance indicator."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ServiceClock from '../components/ServiceClock.jsx';
import { clockFace, countdownFor, speakersPart } from '../lib/service-clock.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const NOW = Date.parse('2026-12-31T18:00:00Z'); // noon in Champaign
const ago = (min) => new Date(NOW - min * 60000).toISOString();
const run = (min, minutes, by = 'hand') => ({
  at: new Date(NOW).toISOString(),
  may: true,
  service: null,
  running: { id: 'r', title: 'The message', minutes, since: ago(min), by },
});

describe('what the clock says', () => {
  it('the time it is, and the time left; then the last minutes; then by how much it went past', () => {
    expect(clockFace(run(10, 35), NOW)).toMatchObject({ time: '12:00 PM', left: '25:00', note: 'left for The message', state: 'on' });
    expect(clockFace(run(31, 35), NOW).state).toBe('last');
    expect(clockFace(run(37, 35), NOW)).toMatchObject({ left: '2:00', note: 'past the time for The message', state: 'over' });
    expect(clockFace({ service: { title: 'Service', starts_at: new Date(NOW + 90 * 60000).toISOString() } }, NOW)).toMatchObject({
      left: '1:30:00',
      note: 'until Service',
    });
    expect(clockFace(null, NOW)).toMatchObject({ time: '12:00 PM', left: '' });
  });
  it('the wall counts down to every service by itself, only over the welcome screen, and stops soon after it begins', () => {
    const at = (min) => ({ title: 'New Year’s Eve Service', starts_at: new Date(NOW + min * 60000).toISOString() });
    expect(countdownFor({ kind: 'welcome' }, at(10), NOW)).toMatchObject({ kind: 'countdown', title: 'New Year’s Eve Service begins in', done: 'Welcome!' });
    expect(countdownFor({ kind: 'welcome' }, at(-1), NOW)).toBeTruthy();
    for (const [scene, min] of [
      [{ kind: 'welcome' }, 40],
      [{ kind: 'welcome' }, -5],
      [{ kind: 'picture' }, 5],
      [{ kind: 'black' }, 5],
    ])
      expect(countdownFor(scene, at(min), NOW)).toBeNull();
  });
  it('the minutes come from the speaker’s line in the order', () => {
    expect(
      speakersPart([
        { title: 'Welcome', plannedMinutes: 5 },
        { title: 'The Message', plannedMinutes: 40 },
      ])
    ).toEqual({ title: 'The Message', minutes: 40 });
    expect(speakersPart([]).minutes).toBe(35);
  });
});

describe('on the screen', () => {
  let root;
  let held;
  const io = {
    church: async () => 'i',
    readClock: vi.fn(async () => (held ? { ok: true, data: held } : { ok: false })),
    startClock: vi.fn(async (i, title, minutes) => {
      held = { ...run(0, minutes), running: { ...run(0, minutes).running, title } };
      return { ok: true };
    }),
    setClock: vi.fn(async (i, m) => {
      held.running.minutes = m;
      return { ok: true };
    }),
    stopClock: vi.fn(async () => {
      held = { ...held, running: null };
      return { ok: true };
    }),
    pastClocks: async () => [{ id: 'p', title: 'The message', minutes: 35, began_at: ago(60), ended_at: ago(18) }],
  };
  const wait = () =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
  const show = async (el) => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    await act(async () => root.render(el));
    await wait();
  };
  const press = async (words) => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent === words);
    if (!b) throw new Error(`no ${words}`);
    await act(async () => b.click());
    await wait();
  };
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    vi.clearAllMocks();
    held = { ...run(0, 1), running: null };
  });
  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = '';
    vi.useRealTimers();
  });
  it('one push starts it with the minutes in the order; more time, and done, are one push each; what it took is kept', async () => {
    await show(<ServiceClock io={io} segments={[{ title: 'The Message', plannedMinutes: 40 }]} />);
    await press('Start the speaker’s timer');
    expect(io.startClock).toHaveBeenCalledWith('i', 'The Message', 40);
    expect(document.querySelector('[data-testid="clock-left"]').textContent).toMatch(/^(40:00|39:5\d)/);
    await press('5 more minutes');
    expect(io.setClock).toHaveBeenCalledWith('i', 45);
    await press('Full screen');
    expect(document.querySelector('[data-testid="speaker-clock"]').textContent).toMatch(/left for The Message/);
    await press('Close');
    await press('They are done');
    expect(document.querySelector('[data-testid="clock-left"]')).toBeNull();
    expect(document.querySelector('[data-testid="clock-history"]').textContent).toMatch(/35 min42 min/);
  });
  it('somebody who may not run it still sees it; with no signal it goes on counting', async () => {
    held = { ...run(5, 35, 'plan'), may: false };
    await show(<ServiceClock io={io} />);
    expect(document.body.textContent).not.toMatch(/Start the speaker/);
    held = null;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(61000);
    });
    expect(document.body.textContent).toMatch(/No signal. It goes on counting here/);
    expect(document.querySelector('[data-testid="clock-left"]').textContent).toMatch(/^28:/);
  });
  it('nothing on it moves but the numbers', async () => {
    held = run(40, 35);
    await show(<ServiceClock io={io} />);
    await press('Full screen');
    expect(document.body.innerHTML).not.toMatch(/animat|blink|pulse/);
  });
});
