// @vitest-environment jsdom
// Darrell, 2026-12-30: "If this is for the Giver's Creed, then these would be the scriptures for the Giver's Creed... set that along the
// order of service... preset titles that we know... quickly editable" (DR-2544). Made-up service.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { changeReady, nearest, partNow, readyFor } from '../lib/service-ready.js';
import ServiceReady from '../components/ServiceReady.jsx';
import ReadyEditor from '../components/wall/ReadyEditor.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const plan = {
  id: 'p',
  version: 3,
  starts_at: '2027-01-01T04:30:00.000Z',
  parts: [
    { id: 'a', title: "Giver's Creed", minutes: 10, goes: 'press', scene: null, ready: ['2 Corinthians 9:7'] },
    { id: 'b', title: 'Sermon', minutes: 30, goes: 'press', scene: null },
  ],
};
const T = Date.parse(plan.starts_at);
let box;
let root;
// The service is always about to start: read against the real clock, this passed until the service was over and then stopped every change.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: T - 1000 });
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  vi.useRealTimers();
});
const press = (words) => act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words).click());

it('a part has its own name ready, then what was kept for it', () => {
  expect(readyFor(plan.parts[0])).toEqual(["Giver's Creed", '2 Corinthians 9:7']);
  expect(readyFor(plan.parts[1])).toEqual(['Sermon']);
});
it('it opens on the part whose time it is, of the service that is on or next', () => {
  expect(partNow(plan, T - 1000)).toBe('a');
  expect(partNow(plan, T + 12 * 60000)).toBe('b');
  const later = { ...plan, id: 'later', starts_at: '2027-01-03T17:00:00.000Z' };
  expect(nearest([later, plan], T + 3600000).id).toBe('p');
  expect(nearest([later, plan], T + 24 * 3600000).id).toBe('later');
});
it('keeping one never loses what somebody else kept meanwhile', async () => {
  const theirs = { ...plan, version: 4, parts: [plan.parts[0], { ...plan.parts[1], ready: ['Romans 5:19'] }] };
  const save = vi.fn(async (_, p) => (p.version === 4 ? { ok: true, row: p } : { ok: false, stale: true }));
  const got = await changeReady('church', plan, 'b', (l) => [...l, 'John 3:16'], { save, load: async () => [theirs] });
  expect(got.plan.parts[1].ready).toEqual(['Romans 5:19', 'John 3:16']);
});
it('one tap says it, and what is up can be kept for the part', async () => {
  const onSay = vi.fn();
  const change = vi.fn(async (_, p, id, f) => ({ ok: true, plan: { ...p, parts: p.parts.map((x) => (x.id === id ? { ...x, ready: f(x.ready || []) } : x)) } }));
  const show = (up) => act(async () => root.render(createElement(ServiceReady, { up, onSay, church: findIt, load: loadIt, change, atOnce: yes })));
  const findIt = async () => 'church';
  const loadIt = async () => plan;
  const yes = () => true;
  await show('');
  await press('2 Corinthians 9:7');
  expect(onSay).toHaveBeenCalledWith('2 Corinthians 9:7');
  await show('Luke 6:38');
  await press("+ Keep Luke 6:38 for Giver's Creed");
  expect(box.textContent).toContain("✓ Kept for Giver's Creed");
});
it('outside the church app nobody is made known to the church until they ask for it', async () => {
  const church = vi.fn(async () => 'church');
  await act(async () => root.render(createElement(ServiceReady, { onSay: () => {}, church, load: async () => plan, atOnce: () => false })));
  expect(church).not.toHaveBeenCalled();
  await press('Order of service');
  expect(church).toHaveBeenCalledTimes(1);
});
it('in the plan a line is added, changed by tapping it, and taken off', async () => {
  let ready = ['2 Corinthians 9:7'];
  const draw = () => act(async () => root.render(createElement(ReadyEditor, { part: { ready }, onChange: (r) => (ready = r) })));
  await draw();
  await press('2 Corinthians 9:7');
  expect(ready).toEqual([]);
  await draw();
  expect(box.querySelector('input').value).toBe('2 Corinthians 9:7');
  await press('Add it');
  expect(ready).toEqual(['2 Corinthians 9:7']);
});
