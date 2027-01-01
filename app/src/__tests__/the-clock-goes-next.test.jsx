// DR-2576: the full-screen clock is really full screen, moves the service on the wall along, and does not count a part that was left up.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import ServiceClock from '../components/ServiceClock.jsx';
import { clockFace } from '../lib/service-clock.js';

const plan = { id: 'pl', parts: ['Welcome', 'Choir', 'Message'].map((title, i) => ({ id: `p${i}`, title, minutes: 10, goes: 'press' })) };
const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
let root, part, may, by, under;
const io = {
  church: async () => 'i',
  readClock: async () => ({
    ok: true,
    data: { at: new Date().toISOString(), may, service: null, running: by && { id: 'c', by, title: plan.parts[part].title, minutes: 10, since: ago(2) } },
  }),
  readControls: async () => ({ ok: true, data: { run: by === 'plan' ? { plan: 'pl', part: `p${part}` } : {} } }),
  loadPlans: async () => [plan],
  goTo: vi.fn(async (i, p, id) => {
    part = Number(id.slice(1));
    return { ok: true };
  }),
  endPlan: vi.fn(async () => {
    by = '';
    return { ok: true };
  }),
  setClock: vi.fn(async () => ({ ok: true })),
  stopClock: vi.fn(async () => ({ ok: true })),
  startClock: vi.fn(async () => ({ ok: true })),
  pastClocks: async () => [],
};
const wait = () => act(async () => new Promise((r) => setTimeout(r, 30)));
const find = (words) => [...document.querySelectorAll('[data-testid=speaker-clock] button')].find((b) => words.test(b.textContent));
const press = async (b) => {
  await act(async () => b.click());
  await wait();
};
const key = async (k) => {
  await act(async () => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })));
  await wait();
};
const open = async () => {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  await act(async () => root.render(<ServiceClock io={io} />));
  await wait();
  await press([...document.querySelectorAll('button')].find((b) => b.textContent === 'Full screen'));
};
beforeEach(() => {
  vi.clearAllMocks();
  [part, may, by] = [0, true, 'plan'];
  under = vi.fn();
  window.addEventListener('keydown', under);
  Element.prototype.requestFullscreen = vi.fn(async () => {});
});
afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
  window.removeEventListener('keydown', under);
  delete Element.prototype.requestFullscreen;
});

describe('the full-screen clock', () => {
  it('asks for the whole screen, and Next and Back move the service on the wall', async () => {
    await open();
    expect(Element.prototype.requestFullscreen).toHaveBeenCalled();
    expect(find(/Back/).disabled).toBe(true);
    await press(find(/^Next: Choir/));
    expect(io.goTo).toHaveBeenLastCalledWith('i', 'pl', 'p1');
    await press(find(/Back: Welcome/));
    expect(io.goTo).toHaveBeenLastCalledWith('i', 'pl', 'p0');
  });
  it('the arrow keys and a clicker do the same, and nothing under it moves', async () => {
    await open();
    await key('ArrowRight');
    await key('PageDown');
    expect(part).toBe(2);
    expect(find(/last part/).disabled).toBe(true);
    await key('ArrowLeft');
    expect(part).toBe(1);
    expect(under).not.toHaveBeenCalled();
    await key('Escape');
    expect(document.querySelector('[data-testid=speaker-clock]')).toBeNull();
  });
  it('a speaker timed by hand has more time, fewer and done there; a member has only Close', async () => {
    by = 'hand';
    await open();
    expect(find(/^5 more minutes$/) && find(/^5 fewer$/) && find(/^They are done$/)).toBeTruthy();
    act(() => root.unmount());
    document.body.innerHTML = '';
    may = false;
    await open();
    expect([...document.querySelectorAll('[data-testid=speaker-clock] button')].map((b) => b.textContent)).toEqual(['Close']);
  });
  it('a part left up on the wall long after its time is not counted against anybody; a speaker who runs over is', () => {
    const at = Date.now();
    const run = (over, how) => ({ running: { title: 'Welcome', minutes: 10, since: new Date(at - (10 + over) * 60000).toISOString(), by: how } });
    expect(clockFace(run(83, 'plan'), at)).toMatchObject({ left: '', note: 'Welcome is still up on the wall', state: 'quiet' });
    expect(clockFace(run(6, 'plan'), at)).toMatchObject({ left: '6:00', state: 'over' });
    expect(clockFace(run(83, 'hand'), at)).toMatchObject({ left: '1:23:00', state: 'over' });
  });
});
