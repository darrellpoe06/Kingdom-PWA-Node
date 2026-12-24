// @vitest-environment jsdom
// Worker pay and taxes, from both sides (DR-2317).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WorkerYear, { MyPayYear } from '../modules/properties/WorkerYear.jsx';
import EveryProperty from '../modules/properties/EveryProperty.jsx';
import { OPS, dueDay, standing, toDo } from '../modules/properties/worker-year.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root = null;
let host = null;
const close = () => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
};
afterEach(close);
const show = async (el) => {
  close();
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
};
const all = (id) => [...host.querySelectorAll(`[data-testid="${id}"]`)];
const one = (id) => all(id)[0] || null;
const click = (el) => act(async () => el.click());
const put = (el, value) =>
  act(async () => {
    const kind = el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(kind.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const line = (o = {}) => ({ id: 'p1', amount: 2100, on: '2026-05-01', how: 'check', for: 'Roof', job: true, ...o });
const who = (o = {}) => ({
  worker: 'u1',
  name: 'Cal Worker',
  signs_in: true,
  counted: 2100,
  not_counted: 0,
  how_unknown: 0,
  lines: [line()],
  w9_on: null,
  corporation: false,
  form_given: null,
  ...o,
});
const opsFor = (rows) => ({
  year: vi.fn(async () => ({ ok: true, data: rows })),
  mine: vi.fn(async () => ({ ok: true, data: rows })),
  pay: vi.fn(async () => ({ ok: true })),
  correct: vi.fn(async () => ({ ok: true })),
  say: vi.fn(async () => ({ ok: true })),
  tax: vi.fn(async () => ({ ok: true })),
});

describe('the rule', () => {
  it('is $2,000 for 2026 and $600 for 2025, at the line and not only past it', () => {
    expect(standing({ counted: 1999.99 }, 2026).reached).toBe(false);
    expect(standing({ counted: 2000 }, 2026).reached).toBe(true);
    expect(standing({ counted: 600 }, 2025).reached).toBe(true);
    expect(standing({ counted: 2500 }, 2027).about).toBe(true);
  });
  it('is due January 31, or the Monday after a weekend', () => {
    expect(dueDay(2026)).toBe('2027-02-01');
    expect(dueDay(2027)).toBe('2028-01-31');
  });
  it('asks nothing of a corporation but keeps the W-9 first', () => {
    expect(standing({ counted: 9000, corporation: true }, 2026).needsForm).toBe(false);
    expect(toDo(who({ how_unknown: 2 }), 2026)).toEqual([
      'Get their signed W-9 now',
      'Say how 2 payments were made',
      'Send their 2026 Form 1099-NEC by February 1, 2027',
    ]);
    expect(toDo(who({ w9_on: '2026-05-01', form_given: '2027-01-15' }), 2026)).toEqual([]);
  });
});

describe('the owner', () => {
  it('sees who needs a form, the day, and marks the W-9', async () => {
    const ops = opsFor([
      who(),
      who({ worker: 'n:dee', name: 'Dee', counted: 90, signs_in: false, lines: [line({ id: 'p2', amount: 90, how: null, job: false })], how_unknown: 1 }),
    ]);
    await show(<WorkerYear instanceId="i" ops={ops} today="2026-12-24" />);
    expect(one('year-says').textContent).toMatch(/1 worker needs a 2026 Form 1099-NEC\. Due February 1, 2027/);
    await click(all('w9')[0]);
    expect(ops.tax).toHaveBeenCalledWith('i', expect.objectContaining({ worker: 'u1', corporation: false }));
    await put(one('how-p2'), 'card');
    expect(ops.say).toHaveBeenCalledWith('p2', 'card');
  });
  it('names each app, and asks what decides who reports it', async () => {
    const ops = opsFor([who({ lines: [line({ id: 'p3', how: 'cashapp', business: null, ref: '#A1' })] })]);
    await show(<WorkerYear instanceId="i" ops={ops} today="2026-12-24" />);
    const names = [...one('how-p3').options].map((o) => o.textContent).join();
    for (const n of ['Cash App', 'Zelle', 'Venmo', 'PayPal', 'Apple Cash', 'Money order']) expect(names).toContain(n);
    await put(one('business-p3'), 'yes');
    expect(ops.say).toHaveBeenCalledWith('p3', 'cashapp', true);
  });
  it('opens on last year in January, when the forms are due', async () => {
    const ops = opsFor([]);
    await show(<WorkerYear instanceId="i" ops={ops} today="2027-01-05" />);
    expect(ops.year).toHaveBeenCalledWith('i', 2026);
  });
  it('writes down pay for someone with an account by their account', async () => {
    const ops = opsFor([]);
    await show(
      <WorkerYear instanceId="i" ops={ops} today="2026-12-24" invites={[{ role_label: 'field_worker', claimed_by: 'u1', display_name: 'Cal Worker' }]} />
    );
    await put(one('pay-who'), 'u1');
    await put(one('pay-amount'), '$120');
    await click(one('pay-save'));
    expect(ops.pay).toHaveBeenCalledWith('i', expect.objectContaining({ worker: 'u1', name: 'Cal Worker', amount: 120, how: 'check', on: '2026-12-24' }));
  });
  it('is a tab for the owner and for nobody else', async () => {
    await show(<EveryProperty instanceId="i" role="owner" ops={{ homesICanTell: async () => ({ ok: true, data: [] }) }} payOps={opsFor([])} />);
    expect(one('every-tab-pay')).toBeTruthy();
    await show(<EveryProperty instanceId="i" role="manager" ops={{ homesICanTell: async () => ({ ok: true, data: [] }) }} />);
    expect(one('every-tab-pay')).toBeNull();
  });
});

describe('the worker', () => {
  const mine = (o = {}) => ({ payer: 'Pay Co', counted: 2100, not_counted: 0, lines: [line()], w9: false, corporation: false, form_given: null, ...o });
  it('is told without asking: the total, the W-9, the form and its day', async () => {
    await show(<MyPayYear ops={opsFor([mine()])} today="2026-12-24" />);
    expect(one('my-pay').textContent).toMatch(/\$2,100\.00 in 2026/);
    expect(one('my-w9').textContent).toMatch(/in person/);
    expect(one('my-form').textContent).toMatch(/February 1, 2027/);
  });
  it('under the line, it is still income', async () => {
    await show(<MyPayYear ops={opsFor([mine({ counted: 90, w9: true })])} today="2026-12-24" />);
    expect(one('my-pay').textContent).toMatch(/still income/);
    expect(one('my-form')).toBeNull();
  });
  it('shows nothing to someone nobody has paid', async () => {
    const ops = opsFor([]);
    await show(<MyPayYear ops={ops} today="2026-12-24" />);
    expect(ops.mine).toHaveBeenCalled();
    expect(host.textContent).toBe('');
  });
});

it('no field anywhere asks for a tax number', async () => {
  await show(<WorkerYear instanceId="i" ops={opsFor([who()])} today="2026-12-24" />);
  expect([...host.querySelectorAll('input, select')].some((e) => /ssn|social|ein|tax number/i.test(e.closest('label')?.textContent || ''))).toBe(false);
});
it('a server that is not updated yet says so plainly', async () => {
  const r = await OPS.year('i', 2026, { rpc: async () => ({ error: { message: 'Could not find the function' } }) });
  expect(r).toEqual({ ok: false, reason: expect.stringMatching(/still being updated/) });
});
