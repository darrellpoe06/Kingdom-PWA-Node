// "Fill in this home" is asked once (DR-2323). Each case is filled, read back the
// way the database keeps it, and must never be offered again.
import { expect, it } from 'vitest';
import { fillPlan } from '../modules/properties/past-applications.js';
import { fillFromApplication } from '../modules/properties/tenant-form-cloud.js';
import { keepWhoLivesHere } from '../modules/properties/keep-who-lives-here.js';
import { homesBoard } from '../modules/properties/tenant-form.js';

const app = (answers = {}) => ({
  id: 'a1',
  rental_id: 'r1',
  applicant_name: 'Ann  Lee',
  applicant_phone: '217-555-0100',
  applicant_email: 'ann@example.com',
  created_at: '2023-05-01T00:00:00Z',
  answers,
});
const FULL = { 'pets.describe': 'No', 'emergency.name': 'Bo Lee 217-555-0111', 'occupants.adults': 'Ann, Bo' };

async function pressAndReadBack({ rental = {}, door = {}, answers = FULL }) {
  const home = { id: 'r1', slug: 'one', instance_id: 'i', address: '1 Main', display_name: '1 Main', ...rental };
  let tenancy = { id: 't1', instance_id: 'i', rental_ref: 'one', status: 'active', tenant_name: '', tenant_phone: '', ...door };
  let kept = {};
  const board = () => homesBoard({ rentals: [home], doors: [tenancy], details: [{ tenancy_id: 't1', details: kept }] });
  const io = {
    createTenancy: async () => {
      throw new Error('a second tenancy was made');
    },
    updateTenancy: async (id, patch) => {
      tenancy = { ...tenancy, ...patch };
      return { ok: true, row: tenancy };
    },
    saveTenancyDetails: async (id, v) => {
      kept = Object.fromEntries(Object.entries({ ...kept, ...v }).filter(([, x]) => String(x).trim()));
      return { ok: true };
    },
  };
  const before = fillPlan(board(), [app(answers)]);
  for (const p of before) expect(await fillFromApplication(p, io)).toMatchObject({ ok: true });
  return { before, after: fillPlan(board(), [app(answers)]), tenancy: () => tenancy };
}

it('the live case: a first name on the home, and no name on the tenancy', async () => {
  const r = await pressAndReadBack({ rental: { tenant_name: 'Ann' }, door: { status: 'pending', tenant_phone: '2175550100' } });
  expect(r.before).toHaveLength(1);
  expect(r.after).toEqual([]);
  expect(r.tenancy().tenant_name).toBe('Ann Lee');
});
it.each([
  ['a whole name on the home, none on the tenancy', { rental: { tenant_name: 'Ann Lee' } }],
  ['a first name on the tenancy', { door: { tenant_name: 'Ann' } }],
  ['a whole name on the tenancy', { door: { tenant_name: 'Ann Lee' } }],
  ['an application with a blank answer', { door: { tenant_name: 'Ann Lee' }, answers: { ...FULL, 'pets.describe': '  ', 'emergency.relationship': ' ' } }],
])('%s: one press, and it is never asked again', async (_, home) => {
  const r = await pressAndReadBack(home);
  expect(r.before).toHaveLength(1);
  expect(r.after).toEqual([]);
  expect(r.tenancy().tenant_name).toBe('Ann Lee');
});

function store({ rental = {}, door = {}, details = {}, changes = [], application = {} }) {
  const home = { id: 'r1', slug: 'one', instance_id: 'i', address: '1 Main', display_name: '1 Main', status: 'paying', ...rental };
  const s = { tenancy: { id: 't1', instance_id: 'i', rental_ref: 'one', status: 'pending', tenant_name: '', ...door }, kept: details, writes: 0 };
  const io = {
    loadTenantForms: async () => ({ ok: true, requests: [], details: [{ tenancy_id: 't1', details: s.kept }] }),
    loadApplications: async () => ({ ok: true, applications: [{ ...app(FULL), imported_from: 'google', status: 'submitted', ...application }] }),
    loadRecordChanges: async () => ({ ok: true, changes }),
    fillFromApplication: (p) =>
      fillFromApplication(p, {
        updateTenancy: async (id, patch) => {
          s.writes += 1;
          s.tenancy = { ...s.tenancy, ...patch };
          return { ok: true, row: s.tenancy };
        },
        saveTenancyDetails: async (id, v) => {
          s.writes += 1;
          s.kept = { ...s.kept, ...v };
          return { ok: true };
        },
      }),
  };
  s.open = () => keepWhoLivesHere({ rentals: [home], doors: [s.tenancy] }, io);
  return s;
}

it('who we show living there is kept by itself, and once', async () => {
  const s = store({ door: { tenant_name: 'Ann Lee' } });
  expect(await s.open()).toEqual(['1 Main']);
  expect(s.tenancy).toMatchObject({ status: 'active', tenant_name: 'Ann Lee', tenant_phone: '217-555-0100' });
  expect(s.kept).toMatchObject({ pets: 'No', emergencyName: 'Bo Lee' });
  const { writes } = s;
  expect(await s.open()).toEqual([]);
  expect(s.writes).toBe(writes);
});
it('what a person changed or took away is never put back', async () => {
  const s = store({
    door: { status: 'active', tenant_name: 'Ann Lee', tenant_phone: '217-555-0199', tenant_email: 'new@example.com' },
    details: { household: 'Ann', emergencyName: 'Cy', emergencyPhone: '1' },
    changes: [{ changes: { pets: { was: 'No', now: null } } }],
  });
  expect(await s.open()).toEqual([]);
  expect(s.writes).toBe(0);
});
it('somebody approved for a home that is not rented yet is still moving in', async () => {
  for (const c of [
    { rental: { status: 'unrented' } },
    { rental: { listed_at: '2026-12-01' } },
    { door: { tenant_name: 'Ann Lee', lease_start: '2999-01-01' } },
    { application: { imported_from: null } },
  ]) {
    const s = store({ door: { tenant_name: 'Ann Lee' }, ...c });
    await s.open();
    expect(s.tenancy.status).toBe('pending');
  }
});
