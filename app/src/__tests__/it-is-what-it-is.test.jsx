// @vitest-environment jsdom
// A move-out is only ever what somebody says it is (DR-2320).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WhoLivesHere from '../modules/properties/WhoLivesHere.jsx';
import DocumentsDesk from '../modules/properties/DocumentsDesk.jsx';
import { hasEnded, transitionEvents } from '../modules/properties/timeline.js';
import { isRentedDoor } from '../lib/door-occupancy.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  await act(async () => {});
};
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.click());
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const T = {
  id: 't1',
  instance_id: 'i',
  rental_ref: 'oak',
  tenant_name: 'Sam Stays',
  tenant_phone: '2175550100',
  monthly_rent: 1150,
  lease_start: '2024-01-01',
  lease_end: '2025-12-31',
  status: 'active',
};
const HOME = { id: 'h1', slug: 'oak', instance_id: 'i', address: '1 Oak', status: 'paying', tenant_name: 'Sam' };
const cloud = () => ({
  updateTenancy: vi.fn(async () => ({ ok: true })),
  updateRental: vi.fn(async () => ({ ok: true })),
  leavingDay: vi.fn(async () => null),
});

describe('a lease that ran out is not a person gone', () => {
  it('they still live there, and no history says they moved out', () => {
    expect(hasEnded(T, [T])).toBe(false);
    expect(transitionEvents(T, [T]).map((e) => e.kind)).toEqual(['move-in']);
  });
  it('they left when somebody said so, or when somebody else has lived there since', () => {
    expect(hasEnded({ ...T, status: 'ended' })).toBe(true);
    expect(hasEnded(T, [T, { ...T, id: 't2', tenant_name: 'Next', lease_start: '2026-01-05', lease_end: null }])).toBe(true);
    expect(hasEnded(T, [T, { ...T, id: 't2', rental_ref: 'elm', lease_start: '2026-01-05' }])).toBe(false);
    expect(isRentedDoor({ status: 'vacant' }, { ...T, status: 'ended' })).toBe(false);
    expect(isRentedDoor({ status: 'vacant' }, T)).toBe(true);
  });
});

describe('who lives here', () => {
  it('says it, gives the number to call, and changes nothing by being opened', async () => {
    const io = cloud();
    await show(<WhoLivesHere tenancy={T} rental={HOME} io={io} />);
    expect(host.textContent).toContain('Sam Stays lives here. $1,150 a month.');
    expect(at('their-number').querySelector('a[href="tel:2175550100"]')).toBeTruthy();
    expect(at('have-gone'), 'a manager calls them; the owner says who has gone').toBeNull();
    expect(io.updateTenancy).not.toHaveBeenCalled();
  });
  it('a move-out needs a day somebody chose, and can be taken back', async () => {
    const io = cloud();
    await show(<WhoLivesHere tenancy={T} rental={HOME} owner io={io} today="2026-12-24" />);
    await press(at('have-gone'));
    expect(at('the-day').value).toBe('');
    expect(at('say-it').disabled).toBe(true);
    await type(at('the-day'), '2026-12-20');
    await press(at('say-it'));
    expect(io.updateTenancy.mock.calls[0][1]).toEqual({ status: 'ended', lease_end: '2026-12-20', moving_out_on: null });
    await press(at('still-lives-here'));
    expect(io.updateTenancy.mock.calls[1][1]).toEqual({ status: 'active', lease_end: '2025-12-31', moving_out_on: null });
    expect(io.updateRental.mock.calls[1][1]).toEqual({ status: 'paying', tenant_name: 'Sam' });
  });
  it('telling us they are leaving does not end anything', async () => {
    const io = cloud();
    await show(<WhoLivesHere tenancy={T} rental={HOME} owner io={io} today="2026-12-24" />);
    await press(at('told-us'));
    await type(at('the-day'), '2027-01-31');
    await press(at('say-it'));
    expect(io.updateTenancy.mock.calls[0][1]).toEqual({ moving_out_on: '2027-01-31' });
    expect(at('leaving').textContent).toMatch(/January 31, 2027.*live here until you say they have gone/);
    await press(at('staying'));
    expect(io.updateTenancy.mock.calls[1][1]).toEqual({ moving_out_on: null });
  });
});

describe('the papers', () => {
  const desk = (tenancy) =>
    show(
      <DocumentsDesk
        rental={HOME}
        rentals={[HOME]}
        tenancy={tenancy}
        load={async () => ({ ok: true, applications: [] })}
        watch={async () => null}
        loadRecord={async () => ({ ok: true, details: {} })}
        loadHouse={async () => ({ ok: true, lease: null })}
      />
    );
  const openPaper = (title) => press([...host.querySelectorAll('span')].find((s) => s.textContent === title).parentElement.querySelector('button'));
  it('the move-out paper asks first, and never says a day by itself', async () => {
    await desk(T);
    await openPaper('Move-out and deposit accounting');
    expect(at('is-it-a-move-out').textContent).toContain('Is Sam Stays moving out?');
    expect(at('document-open')).toBeNull();
    await press(at('no-lives-here'));
    expect(at('is-it-a-move-out')).toBeNull();
    await openPaper('Move-out and deposit accounting');
    await press(at('yes-moving-out'));
    expect(at('document-open').textContent).toContain('Moved out: [day they moved out]');
    expect(at('document-open').textContent).toContain('Say the day they moved out first');
  });
});
