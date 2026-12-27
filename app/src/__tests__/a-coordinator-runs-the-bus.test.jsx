// Deacon Anderson runs the bus ministry, and nothing else (DR-2451). Darrell 2026-12-27.
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { deriveAccess } from '../lib/bus-ministry.js';
import BusRoster, { connectWords } from '../components/BusRoster.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let box;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
});
const draw = async (over = {}) => {
  const p = {
    drivers: [],
    canEdit: true,
    office: true,
    reportSkip: vi.fn(),
    save: vi.fn(async () => ({ saved: true })),
    remove: vi.fn(async () => ({ deleted: true })),
    connect: vi.fn(),
    ...over,
  };
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(<BusRoster {...p} />));
  return p;
};
const tap = async (t) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(t));
  expect(b, `a button: ${t}`).toBeTruthy();
  await act(async () => b.click());
};
const has = (t) => [...box.querySelectorAll('button')].some((x) => x.textContent.trim().startsWith(t));
const deacon = { id: 'd1', displayName: 'Deacon', phone: '217-555-0100', role: 'coordinator', userId: null };
const driver = { id: 'd2', displayName: 'Driver', phone: '217-555-0101', role: 'driver', userId: null };

describe('who may do what', () => {
  it('a coordinator edits and is not the office', () => {
    expect(deriveAccess('member', true, true)).toEqual({ office: false, canEdit: true, canSee: true });
    expect(deriveAccess('member', true, false)).toEqual({ office: false, canEdit: false, canSee: true });
    expect(deriveAccess('owner', false)).toEqual({ office: true, canEdit: true, canSee: true });
  });
});

describe('the list', () => {
  it('the office adds a coordinator by phone', async () => {
    const p = await draw();
    expect(box.textContent).toContain('No coordinator yet');
    await tap('Add a driver or a coordinator');
    const put = async (el, v) =>
      act(async () => {
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      });
    const [name, phone] = box.querySelectorAll('input');
    await put(name, 'Deacon');
    await put(phone, '217-555-0100');
    await put(box.querySelector('select'), 'coordinator');
    expect(box.textContent).toContain('cannot make another coordinator or an admin');
    await tap('Save');
    expect(p.save).toHaveBeenCalledWith({ displayName: 'Deacon', phone: '217-555-0100', email: '', role: 'coordinator' });
  });
  it('says who it found, and opens nothing until somebody says yes', async () => {
    const connect = vi.fn(async (_, yes) => (yes ? { connected: true } : { found: 'u9', name: 'Somebody', since: '2026-12-27' }));
    await draw({ drivers: [deacon], connect });
    await tap('Connect their sign-in');
    expect(box.textContent).toContain('named “Somebody”');
    expect(connect).toHaveBeenCalledTimes(1);
    await tap('No');
    expect(connect).toHaveBeenCalledTimes(1);
    await tap('Connect their sign-in');
    await tap('Yes, connect');
    expect(connect).toHaveBeenLastCalledWith('d1', 'u9');
    expect(box.textContent).toContain('can run the bus ministry now');
  });
  it('a coordinator is not offered the office’s choices', async () => {
    await draw({ office: false, drivers: [{ ...deacon, userId: 'u1' }, driver] });
    expect(box.querySelectorAll('[data-testid="bus-roster"] li')).toHaveLength(2);
    expect([...box.querySelectorAll('li')][0].textContent).not.toContain('Remove');
    await tap('Add a driver');
    expect([...box.querySelectorAll('option')].map((o) => o.value)).not.toContain('coordinator');
  });
  it('a driver sees the list and changes nothing', async () => {
    await draw({ canEdit: false, office: false, drivers: [driver] });
    expect(has('Connect') || has('Remove') || has('Add')).toBe(false);
  });
  it('every answer says what to do next', () => {
    for (const r of ['no-sign-in', 'no-number', 'two-sign-ins', 'ask-office', 'connected', 'not-yours', 'unreachable'])
      expect(connectWords(r, 'Deacon').length, r).toBeGreaterThan(20);
    expect(connectWords('no-sign-in', 'Deacon')).toContain('same number');
  });
});
