// @vitest-environment jsdom
// Darrell, 2026-12-28: what to get from a 1099 worker so we can flow, without holding them back (DR-2491).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { MyWorkInfo, WorkerForm, WorkerReady } from '../modules/properties/WorkerInfo.jsx';
import { GROUPS, changed, readyFor } from '../modules/properties/worker-info.js';
import { readFileSync } from 'node:fs';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  box?.remove();
});
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const show = async (el) => {
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(el));
};
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const press = (el) => act(async () => el.click());
const row = (more = {}) => ({
  person: 'p',
  invites: ['i1'],
  name: 'Caleb Stone',
  mine: true,
  details: {},
  w9_on: null,
  corporation: false,
  worker: 'k',
  set_at: null,
  ...more,
});
const ops = (data, did = []) => ({
  load: async () => ({ ok: true, data }),
  save: async (...a) => (did.push(['save', ...a]), { ok: true }),
  w9: async (...a) => (did.push(['w9', ...a]), { ok: true }),
});

describe('the worker’s form', () => {
  it('sends only what was filled in, and nothing is required', async () => {
    const did = [];
    await show(createElement(WorkerForm, { row: row(), instanceId: 'i', ops: ops([], did), onClose: () => {} }));
    expect(box.querySelectorAll('[required]')).toHaveLength(0);
    expect(at('wi-save').disabled).toBe(true);
    await type(at('wi-hours'), 'After 4');
    await press(at('wi-save'));
    expect(did).toEqual([['save', 'i', 'p', { hours: 'After 4' }]]);
    expect(box.textContent).toContain('You can come back and add more any time');
  });
  it('asks about insurance and a license only when they apply', async () => {
    await show(createElement(WorkerForm, { row: row(), instanceId: 'i', ops: ops([]) }));
    expect([at('wi-insurer'), at('wi-license')]).toEqual([null, null]);
    await type(at('wi-insured'), 'Yes');
    await press([...box.querySelectorAll('label')].find((l) => l.textContent === 'Plumbing').querySelector('input'));
    expect(at('wi-insuranceEnds') && at('wi-license')).toBeTruthy();
  });
  it('PROVEN TO CATCH: an owner filling it in does not say yes for them', async () => {
    await show(createElement(WorkerForm, { row: row({ mine: false }), instanceId: 'i', ops: ops([]) }));
    expect(at('wi-agree')).toBeNull();
    expect(box.textContent).toContain('They say yes to this themselves');
  });
  it('the boxes on the screen are the ones the database takes', () => {
    const sql = readFileSync('../infra/supabase/migrations-auto/0434-what-we-need-from-a-worker.sql', 'utf8');
    const known = sql.slice(sql.indexOf('known constant'), sql.indexOf('];', sql.indexOf('known constant')));
    for (const f of GROUPS.flatMap((g) => g.fields)) expect(known, f.key).toContain(`'${f.key}'`);
  });
});

describe('what is ready', () => {
  it('a list, with what is still to get', () => {
    expect(readyFor(row()).have).toBe(0);
    const r = readyFor(row({ w9_on: '2026-12-28', details: { work: ['Lawn and snow'], hours: 'Any', payHow: 'cash', insured: 'No' } }));
    expect([r.have, r.all]).toEqual([5, 8]);
    expect(r.missing).toEqual(['Who to call for them', 'Their mailing address', 'Their yes to how we work']);
  });
  it('says so when insurance has run out', () => {
    expect(readyFor(row({ details: { insured: 'Yes', insuranceEnds: '2026-12-01' } }), '2026-12-28').missing).toContain('Their insurance ran out 2026-12-01');
  });
  it('the owner marks the W-9 in hand from the list', async () => {
    const did = [];
    await show(createElement(WorkerReady, { row: row({ mine: false }), instanceId: 'i', ops: ops([], did) }));
    expect(box.textContent).toContain('Ready: 0 of 8');
    await press(at('ready-w9'));
    expect(did[0].slice(0, 2)).toEqual(['w9', 'i']);
    expect(did[0][3]).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
});

it('on the worker’s own screen it is one quiet button, and nothing for someone with no place here', async () => {
  await show(createElement(MyWorkInfo, { instanceId: 'i', ops: ops([row()]) }));
  expect(box.querySelectorAll('button')).toHaveLength(1);
  act(() => root.unmount());
  root = null;
  box.remove();
  await show(createElement(MyWorkInfo, { instanceId: 'i', ops: ops([row({ mine: false })]) }));
  expect(box.textContent).toBe('');
});
it('only what changed is sent', () => {
  expect(changed({ a: '1', b: ['x'] }, { a: '1', b: ['x', 'y'], c: '' })).toEqual({ b: ['x', 'y'] });
});
