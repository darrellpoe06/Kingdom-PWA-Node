// What a tenant told us, when, and changing it (DR-2503).
// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { default: MyInformation } = await import('../modules/properties/MyInformation.jsx');
const { default: FirstToLatest } = await import('../modules/properties/FirstToLatest.jsx');
const { fieldStories } = await import('../modules/properties/tenant-form.js');
let root;
let box;
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const tap = (id) => act(async () => at(id).click());
const type = (id, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(at(id), v);
    at(id).dispatchEvent(new Event('input', { bubbles: true }));
  });
const HOME = { id: 't1', tenant_phone: '5550100437', tenant_email: 'ruth@practice.test' };
const CHANGES = [
  { id: 'c3', at: '2026-12-28T18:00:00Z', by_role: 'landlord', changes: { anythingElse: { was: null, now: 'the owner wrote this' } } },
  { id: 'c2', at: '2026-12-27T18:00:00Z', by_role: 'tenant', changes: { pets: { was: 'None', now: 'One cat' }, cell: { was: null, now: '5550100437' } } },
];
const make = (over = {}) => ({
  loadTenantRecord: vi.fn(async () => ({ ok: true, details: { pets: 'One cat', emergencyName: 'Naomi Cole' } })),
  loadRecordChanges: vi.fn(async () => ({ ok: true, changes: CHANGES })),
  changeHowToReachMe: vi.fn(async () => ({ ok: true })),
  saveTenancyDetails: vi.fn(async () => ({ ok: true })),
  ...over,
});
const show = async (io, props = {}) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(<MyInformation tenancy={HOME} io={io} {...props} />));
};
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
});

describe('a tenant keeps their own information', () => {
  it('shows what we have, and what they told us with its day, and not what an owner wrote', async () => {
    await show(make());
    expect(box.textContent).toContain('(555) 010-0437');
    expect(box.textContent).toContain('Naomi Cole');
    const told = at('what-i-told-you').textContent;
    expect(told).toContain('Dec 27, 2026');
    expect(told).toContain('Pets: One cat (was None)');
    expect(told).toContain('Cell phone: 5550100437');
    expect(box.textContent).not.toContain('the owner wrote this');
  });
  it('sends only what changed, and says it is saved', async () => {
    const io = make();
    await show(io);
    await tap('update-my-information');
    expect(at('save-my-information').disabled).toBe(true);
    await type('mine-pets', '');
    await tap('save-my-information');
    expect(io.saveTenancyDetails).toHaveBeenCalledWith('t1', { pets: '' });
    expect(io.changeHowToReachMe).not.toHaveBeenCalled();
    expect(box.textContent).toContain('Saved. Thank you.');
  });
  it('does not save half a number, and never an empty one over a real one', async () => {
    const io = make();
    await show(io);
    await tap('update-my-information');
    for (const v of ['555', '']) {
      await type('mine-cell', v);
      expect(at('save-my-information').disabled).toBe(true);
    }
    await type('mine-cell', '555 010 0499');
    await tap('save-my-information');
    expect(at('is-this-right').textContent).toContain('(555) 010-0499');
    expect(io.changeHowToReachMe).not.toHaveBeenCalled();
    await tap('save-my-information');
    expect(io.changeHowToReachMe).toHaveBeenCalledWith('t1', '5550100499', 'ruth@practice.test');
  });
  it('keeps what they typed when it did not save', async () => {
    await show(make({ saveTenancyDetails: async () => ({ ok: false }) }));
    await tap('update-my-information');
    await type('mine-pets', 'Two cats');
    await tap('save-my-information');
    expect(box.textContent).toContain('What you typed is still here');
    expect(at('mine-pets').value).toBe('Two cats');
  });
  it('an owner looking through a tenant’s eyes cannot change it', async () => {
    await show(make(), { look: true });
    expect(at('update-my-information')).toBeNull();
  });
});

const CELL = [
  { id: '3', at: '2026-12-28T18:00:00Z', by_role: 'tenant', changes: { cell: { was: '5550100441', now: '5550100442' } } },
  { id: '1', at: '2026-12-24T18:00:00Z', by_role: 'record', changes: { cell: { was: null, now: '5550100440' }, name: { was: null, now: 'Ruth Cole' } } },
  { id: '2', at: '2026-12-26T18:00:00Z', by_role: 'landlord', changes: { cell: { was: '5550100440', now: '5550100441' } } },
];
describe('the first, the latest and all between (0440)', () => {
  it('puts them in order with who and when', () => {
    const cell = fieldStories(CELL).find((s) => s.key === 'cell');
    expect(cell.values.map((v) => `${v.value} ${v.by}`)).toEqual(['5550100440 what was already on file', '5550100441 an owner', '5550100442 the tenant']);
    expect(fieldStories([CELL[2]])[0].values[0]).toMatchObject({ value: '5550100440', at: null });
  });
  it('an owner puts an earlier one back; a manager only reads', async () => {
    const putBack = vi.fn(async () => ({ ok: true }));
    const load = async () => ({ ok: true, changes: CELL });
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
    const open = async (el) => {
      await act(async () => root.render(el));
      await act(async () => {
        at('first-to-latest').open = true;
        at('first-to-latest').dispatchEvent(new Event('toggle'));
      });
    };
    await open(<FirstToLatest key="o" tenancyId="t1" load={load} putBack={putBack} />);
    const told = at('story-cell').textContent;
    expect(told).toMatch(/Latest: 5550100442.*First: 5550100440/);
    await act(async () => at('story-cell').querySelectorAll('button')[1].click());
    expect(putBack).toHaveBeenCalledWith('cell', '5550100440');
    await open(<FirstToLatest key="m" tenancyId="t1" load={load} />);
    expect(at('story-cell').querySelector('button')).toBeNull();
  });
});
