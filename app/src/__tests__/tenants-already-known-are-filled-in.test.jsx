// DR-2272. Darrell, 2026-12-23: "our current tenants information should be added
// to the current place they are renting... why have them fill out what they
// already have... updating their information is easier". Everyone here is made up.
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { fillPlan, APPLICATIONS_CHANGED } from '../modules/properties/past-applications.js';
import { tenantFormText } from '../modules/properties/tenant-form.js';
import TenantForms from '../modules/properties/TenantForms.jsx';
import TenantForm from '../modules/properties/TenantForm.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const app = (id, name, x = {}) => ({
  id,
  applicant_name: name,
  applicant_phone: '',
  created_at: '2023-03-05T00:00:00Z',
  answers: { 'pets.hasPets': 'no', 'emergency.name': 'Aunt 217-555-0111' },
  ...x,
});
const row = (id, name, x = {}) => ({ id, name, phone: '', place: `Home ${id}`, answers: {}, request: null, ...x });

let undo = [];
afterEach(async () => {
  for (const f of undo.splice(0)) await f();
});
const show = async (C, props) => {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(async () => root.render(createElement(C, props)));
  undo.push(async () => {
    await act(async () => root.unmount());
    host.remove();
  });
  return host;
};
const settle = () => act(async () => new Promise((r) => setTimeout(r, 5)));
const $ = (host, id) => host.querySelector(`[data-testid="${id}"]`);

describe('who is matched to a home', () => {
  const plan = (rows, apps) => fillPlan(rows, apps).map((p) => [p.row.id, p.app.id]);
  it('by phone, by full name, or by first name for that same home', () => {
    expect(plan([row('1', 'Any Name', { phone: '217-555-0100' })], [app('a', 'Other Spelling', { applicant_phone: '(217) 555-0100' })])).toEqual([['1', 'a']]);
    expect(plan([row('2', 'Sam Doe')], [app('b', 'sam doe')])).toEqual([['2', 'b']]);
    expect(plan([row('3', 'Sam')], [app('c', 'Sam Doe', { rental_id: '3' })])).toEqual([['3', 'c']]);
  });
  it('never a guess: a first name for another home, or two people with one name', () => {
    expect(plan([row('3', 'Sam')], [app('c', 'Sam Doe', { rental_id: '9' })])).toEqual([]);
    const two = [app('a', 'Sam Doe', { applicant_phone: '2175550100' }), app('b', 'Sam Doe', { applicant_phone: '2175550122' })];
    expect(plan([row('2', 'Sam Doe')], two)).toEqual([]);
  });
  it('the newest application, only where it adds something, and never over a form waiting for a yes', () => {
    const two = [app('old', 'Sam Doe'), app('new', 'Sam Doe', { created_at: '2025-01-01T00:00:00Z' })];
    expect(plan([row('2', 'Sam Doe')], two)).toEqual([['2', 'new']]);
    expect(plan([row('2', 'Sam Doe', { answers: { pets: 'No', emergencyName: 'Aunt', emergencyPhone: '217-555-0111' } })], two)).toEqual([]);
    expect(plan([row('2', 'Sam Doe', { request: { id: 'r' } })], two)).toEqual([]);
  });
});

describe('the landlord fills them all in with one press', () => {
  const RENTALS = ['1', '2'].map((n) => ({
    id: `r${n}`,
    slug: `s${n}`,
    instance_id: 'i',
    display_name: `Home ${n}`,
    status: 'occupied',
    tenant_name: n === '1' ? 'Sam Doe' : 'Pat Roe',
  }));
  const io = (apps) => ({
    loadTenantForms: vi.fn(async () => ({ ok: true, requests: [], details: [] })),
    loadApplications: vi.fn(async () => ({ ok: true, applications: apps })),
    fillFromApplication: vi.fn(async ({ row: r }) => ({ ok: r.id !== 'r2' })),
  });
  it('names each one, fills every home, and says which one did not land', async () => {
    const cloud = io([app('a', 'Sam Doe'), app('b', 'Pat Roe')]);
    const host = await show(TenantForms, { rentals: RENTALS, io: cloud });
    await settle();
    const box = $(host, 'already-known');
    expect(box.textContent).toMatch(/applications from 2 tenants/);
    expect(box.textContent).toMatch(/Home 1: Sam Doe, sent 2023/);
    await act(async () => box.querySelector('button').click());
    await settle();
    expect(cloud.fillFromApplication.mock.calls.map(([x]) => [x.row.id, x.app.id])).toEqual([
      ['r1', 'a'],
      ['r2', 'b'],
    ]);
    expect(host.textContent).toMatch(/1 home filled in/);
    expect(host.textContent).toMatch(/Not filled in: Home 2/);
  });
  it('reads again the moment the old applications come in', async () => {
    const cloud = io([]);
    const host = await show(TenantForms, { rentals: RENTALS, io: cloud });
    await settle();
    expect($(host, 'already-known')).toBe(null);
    cloud.loadApplications.mockResolvedValue({ ok: true, applications: [app('a', 'Sam Doe')] });
    await act(async () => window.dispatchEvent(new CustomEvent(APPLICATIONS_CHANGED)));
    await settle();
    expect($(host, 'already-known').textContent).toMatch(/1 tenant/);
  });
});

describe('the tenant corrects, and does not fill it out again', () => {
  it('the text says we already have most of it', () => {
    expect(tenantFormText({ name: 'Sam Doe', place: 'Home 1', rentalId: 'r1', known: true })).toMatch(/already have most of your information/);
    expect(tenantFormText({ name: 'Sam Doe', place: 'Home 1', rentalId: 'r1' })).not.toMatch(/already have/);
  });
  it('once in, they see what we have, change one answer, and it saves', async () => {
    const save = vi.fn(async () => ({ ok: true }));
    const cloud = {
      loadMyLandlordSeat: async () => ({ ok: true, seat: null }),
      myFormStatus: async () => ({ ok: true, state: 'approved' }),
      myHomeDetails: async () => ({ ok: true, tenancyId: 't1', details: { pets: 'No', emergencyPhone: '217-555-0111' } }),
      saveTenancyDetails: save,
    };
    const host = await show(TenantForm, { rentalId: 'r1', session: { user: { id: 'u1' } }, io: cloud });
    await settle();
    const pets = $(host, 'home-pets');
    expect($(host, 'home-emergencyPhone').value).toBe('217-555-0111');
    await act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(pets), 'value').set.call(pets, 'One cat');
      pets.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => $(host, 'what-we-have-save').click());
    expect(save.mock.calls[0].slice(0, 2)).toEqual(['t1', { pets: 'One cat', emergencyPhone: '217-555-0111' }]);
    expect(host.textContent).toContain('Saved. Thank you.');
  });
});
