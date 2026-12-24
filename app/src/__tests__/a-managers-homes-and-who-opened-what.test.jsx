// A manager's homes, and who opened what (DR-2315). The rule itself is proven in
// the database (0376 smoke); this holds what each person sees and presses.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ManagerHomes, { ClosedHomes } from '../modules/properties/ManagerHomes.jsx';
import { teamActivity } from '../modules/properties/team-activity.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
const wait = async () => {
  for (let i = 0; i < 8; i += 1)
    await act(async () => {
      await Promise.resolve();
    });
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const tap = async (id) => {
  expect(at(id), id).toBeTruthy();
  await act(async () => {
    at(id).click();
  });
  await wait();
};
const type = async (id, v) => {
  await act(async () => {
    const el = at(id);
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
};
const mount = async (C, props) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  await act(async () => {
    root = createRoot(box);
    root.render(createElement(C, props));
  });
  await wait();
};
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

const INV = [
  { instance_id: 'i', role_label: 'manager', claimed_by: 'm', display_name: 'Pat Manager' },
  { instance_id: 'i', role_label: 'manager', claimed_by: null, display_name: 'Not signed in' },
  { instance_id: 'i', role_label: 'manager', claimed_by: 'x', display_name: 'Gone', revoked: true },
];
const HOMES = [
  { rental_id: 'adv', home: 'Adv', reason: 'advertised' },
  { rental_id: 'job', home: 'Leaky', reason: 'job' },
  { rental_id: 'ok', home: 'Settled', reason: null },
];

describe('the owner chooses', () => {
  it('nothing is changed until it is saved; what would be open today is shown first', async () => {
    const ops = {
      loadRules: async () => ({ ok: true, data: [] }),
      homesToday: async () => ({ ok: true, data: HOMES }),
      setHomes: vi.fn(async () => ({ ok: true })),
    };
    await mount(ManagerHomes, { instanceId: 'i', invites: INV, ops });
    expect(box.textContent).toContain('Pat Manager');
    expect(box.textContent).not.toMatch(/Not signed in|Gone/);
    expect(at('homes-save').disabled).toBe(true);
    await tap('homes-reason');
    expect(at('open-today').textContent).toContain('2 of 3');
    expect(box.textContent).toContain('a job there is open');
    expect(box.textContent).toContain('Closed now');
    expect(at('always-adv').disabled, 'advertised is always open').toBe(true);
    await tap('always-ok');
    expect(at('open-today').textContent).toContain('3 of 3');
    expect(ops.setHomes).not.toHaveBeenCalled();
    await tap('homes-save');
    expect(ops.setHomes).toHaveBeenCalledWith('i', 'm', 'reason', ['ok']);
  });
  it('a read that failed is never shown as no homes, and cannot be saved over', async () => {
    const ops = { loadRules: async () => ({ ok: true, data: [] }), homesToday: async () => ({ ok: false, reason: 'down' }), setHomes: vi.fn() };
    await mount(ManagerHomes, { instanceId: 'i', invites: INV, ops });
    await tap('homes-every');
    expect(box.textContent).toContain('could not be read');
    expect(at('homes-save').disabled).toBe(true);
  });
});

describe('the manager says why', () => {
  it('a closed home opens for a day with a reason, and not without one', async () => {
    const ops = {
      closedToMe: async () => ({ ok: true, data: [{ rental_id: 'ok', home: 'Settled' }] }),
      openHome: vi.fn(async () => ({ ok: true, data: 'said' })),
    };
    const onOpened = vi.fn();
    await mount(ClosedHomes, { instanceId: 'i', ops, onOpened });
    await type('closed-pick', 'ok');
    expect(at('closed-open').disabled).toBe(true);
    await type('closed-why', 'Insurance asked for the lease');
    await tap('closed-open');
    expect(ops.openHome).toHaveBeenCalledWith('ok', 'Insurance asked for the lease');
    expect(onOpened).toHaveBeenCalledWith('ok');
  });
  it('with nothing closed there is nothing to show', async () => {
    await mount(ClosedHomes, { instanceId: 'i', ops: { closedToMe: async () => ({ ok: true, data: [] }) } });
    expect(box.innerHTML).toBe('');
  });
});

describe('the log', () => {
  it('PROVEN TO CATCH: who looked, at which home or paper, and why, among what they changed', async () => {
    await mount(() => null, {});
    const [p] = teamActivity({
      invites: INV,
      homes: [{ id: 'h', display_name: '805 Apt 2' }],
      papers: [{ id: 'd', title: 'Lease' }],
      events: [{ id: 'e', by_user: 'm', subject: 'rent', event: 'reported', at: '2026-12-24T10:00:00Z' }],
      openings: [
        { id: 'o1', person: 'm', rental_id: 'h', reason: 'rent', at: '2026-12-24T09:00:00Z' },
        { id: 'o2', person: 'm', rental_id: 'h', reason: 'said', said: 'Insurance asked', at: '2026-12-24T12:00:00Z' },
      ],
      reads: [{ id: 'r', reader_user_id: 'm', document_id: 'd', opened_at: '2026-12-24T11:00:00Z' }],
    });
    expect(p.lines.map((l) => l.said)).toEqual([
      'opened 805 Apt 2 (their reason: Insurance asked)',
      'read a paper: Lease',
      'recorded a rent payment',
      'opened 805 Apt 2 (rent is coming up or not in yet)',
    ]);
  });
});
