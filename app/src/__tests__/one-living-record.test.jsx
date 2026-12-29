// DR-2291, DR-2292. Darrell, 2026-12-24: "We don't want to have our tenants
// start over each year", "20 - 40% of applicants will put down a fake or
// landlord that will help them scam us", and "you already have the data. Get it
// from where it is." Made-up people and numbers.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { changeLines, checkAgainText, correctionsFrom, lastChecked } from '../modules/properties/tenant-form.js';
import { saveTenancyDetails } from '../modules/properties/tenant-form-cloud.js';
import { callsFor, landlordNumberSeen } from '../modules/properties/application-review.js';
import TenantForms from '../modules/properties/TenantForms.jsx';
import TenantForm from '../modules/properties/TenantForm.jsx';
import PastApplications from '../modules/properties/PastApplications.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  for (let i = 0; i < 3; i += 1) await act(async () => new Promise((r) => setTimeout(r, 0)));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const button = (words) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(words));

describe('one record, kept up to date', () => {
  it('an answer can be changed or taken away, and one not shown is not touched', async () => {
    expect(correctionsFrom({ pets: ' two cats ', vehicles: '', ssn: 'x' })).toEqual({ vehicles: '', pets: 'two cats' });
    const rpc = vi.fn(async () => ({ error: null }));
    await saveTenancyDetails('t1', { vehicles: '' }, { rpc });
    expect(rpc.mock.calls[0][1].p_details).toEqual({ vehicles: '' });
  });
  it('says when it was last checked, and asks again after a year', () => {
    const now = Date.parse('2026-12-24T12:00:00Z');
    const row = { stands: 'filled', checkedAt: '2026-06-02T12:00:00Z', checkedBy: 'manager' };
    expect(lastChecked(row, now)).toEqual({ due: false, line: 'Last checked June 2026 by your manager.' });
    expect(lastChecked({ ...row, checkedAt: '2025-11-02T12:00:00Z' }, now).due).toBe(true);
    expect(lastChecked({ stands: 'not-sent' }, now)).toEqual({ due: false, line: '' });
    expect(checkAgainText({ name: 'Ann Lee', place: '9 Elm' })).toMatch(/Nothing to fill out again: change only what is different/);
  });
  it('keeps what it said before, in the words of the form', () => {
    const c = [
      { id: 1, at: 'x', by_role: 'tenant', changes: { pets: { was: 'one cat', now: 'two cats' }, vehicles: { was: 'van', now: null } } },
      { id: 2, at: 'x', by_role: 'landlord', changes: {} },
    ];
    expect(changeLines(c)[0]).toMatchObject({ by: 'the tenant', lines: ['Pets: two cats (was one cat)', 'Cars you park there: taken away (was van)'] });
    expect(changeLines(c)[1].lines).toEqual([]);
  });
  const rentals = [{ id: 'r', slug: 'r', instance_id: 'i', address: '9 Elm', status: 'paying', property_type: 'house' }];
  const doors = [{ id: 't1', instance_id: 'i', rental_ref: 'r', status: 'active', tenant_name: 'Ann Lee', tenant_phone: '2175550100' }];
  const io = {
    loadTenantForms: async () => ({
      ok: true,
      requests: [],
      details: [{ tenancy_id: 't1', details: { pets: 'one cat' }, filled_role: 'landlord', checked_at: '2020-01-02T00:00:00Z', checked_role: 'tenant' }],
    }),
    loadApplications: async () => ({ ok: true, applications: [] }),
    loadRecordChanges: async () => ({ ok: true, changes: [] }),
  };
  it('a manager reads and corrects it, and is not handed the login', async () => {
    await show(<TenantForms rentals={rentals} doors={doors} owner={false} io={io} />);
    expect(at('last-checked').textContent).toMatch(/It has been a year/);
    expect(button('Correct it')).toBeTruthy();
    expect(button('Text them their login')).toBeUndefined();
    await act(async () => root.render(<TenantForms rentals={rentals} doors={doors} io={io} />));
    expect(button('Text them their login')).toBeTruthy();
  });
  it('a tenant with nothing to change says so in one press', async () => {
    const save = vi.fn(async () => ({ ok: true }));
    const mine = {
      loadMyLandlordSeat: async () => ({ ok: true, seat: null }),
      myFormStatus: async () => ({ ok: true, state: 'approved' }),
      myHomeDetails: async () => ({ ok: true, tenancyId: 't1', details: { pets: 'one cat' }, checkedAt: '2025-01-02T12:00:00Z' }),
      saveTenancyDetails: save,
    };
    await show(<TenantForm rentalId="r" session={{ user: { id: 'u' } }} onOpenApp={() => {}} io={mine} />);
    expect(host.textContent).toContain('You never fill it all out again');
    await press(button('Nothing has changed'));
    expect(save.mock.calls[0].slice(0, 2)).toEqual(['t1', { pets: 'one cat' }]);
    expect(save.mock.calls[0][3], 'and the press is their signature (DR-2318)').toMatch(/Pressing the button below is my electronic signature/);
    expect(host.textContent).toContain('We noted that nothing has changed');
  });
  it('the database keeps the change and no one can rewrite it', () => {
    const sql = readFileSync(join(__dirname, '../../../infra/supabase/migrations-auto/0366-one-living-record-for-every-tenant.sql'), 'utf8');
    expect(sql).toMatch(/REVOKE ALL ON public\.tenancy_details_changes FROM anon, authenticated/);
    expect(sql).not.toMatch(/tenancy_details_changes FOR (INSERT|UPDATE|DELETE|ALL)/);
  });
});

it('an owner reads who made a change, and everybody else the role alone (DR-2516)', async () => {
  const { fieldStories, changeLines } = await import('../modules/properties/tenant-form.js');
  const { loadRecordChanges } = await import('../modules/properties/tenant-form-cloud.js');
  const row = { id: 'c1', changes: { cell: { was: '', now: '1' } }, by_role: 'landlord', at: '2026-12-28T12:00:00Z' };
  const client = (names) => {
    const q = { select: () => q, eq: () => q, order: () => q, limit: async () => ({ data: [row], error: null }) };
    return { from: () => q, rpc: async () => names };
  };
  const owner = await loadRecordChanges('t', client({ data: [{ change_id: 'c1', name: 'June Park' }], error: null }));
  expect(fieldStories(owner.changes)[0].values[0].by).toBe('an owner, June Park');
  expect(changeLines(owner.changes)[0].by).toMatch(/, June Park$/);
  const other = await loadRecordChanges('t', client({ data: null, error: { message: 'no' } }));
  expect(fieldStories(other.changes)[0].values[0].by).toBe('an owner');
});

describe('is the landlord real', () => {
  const app = {
    id: 'me',
    applicant_name: 'Dee Moss',
    applicant_phone: '217-555-0101',
    answers: {
      'currentAddress.street': '1 Oak',
      'currentAddress.landlordName': 'Pat Roe',
      'currentAddress.landlordPhone': '(217) 555-0199',
      'previousAddress.street': '2 Fir',
      'previousAddress.landlordName': 'Lou Kay',
      'previousAddress.landlordPhone': '217-555-0177',
      'references.name': 'Sis, 217 555 0199, sister',
    },
  };
  it('names a landlord’s number found where it should not be', () => {
    const others = [
      { id: 'o1', applicant_name: 'Al Fox', applicant_phone: '217 555 0177', created_at: '2024-05-05T12:00:00Z', answers: {} },
      {
        id: 'o2',
        applicant_name: 'Bea Orr',
        applicant_phone: '217 555 0133',
        created_at: '2025-05-05T12:00:00Z',
        answers: { 'currentAddress.landlordPhone': '2175550199', 'currentAddress.landlordName': 'Kim Vale' },
      },
      {
        id: 'o3',
        applicant_name: 'Dee Moss',
        applicant_phone: '2175550101',
        created_at: '2023-05-05T12:00:00Z',
        answers: { 'currentAddress.landlordPhone': '2175550199', 'currentAddress.landlordName': 'Someone Else' },
      },
    ];
    const seen = landlordNumberSeen(app, others);
    expect(seen).toEqual([
      "Pat Roe's number is also one of their references.",
      "Pat Roe's number is also on Bea Orr's application in 2025, as a landlord named Kim Vale.",
      "Lou Kay's number is also the number Al Fox applied with in 2024.",
    ]);
  });
  it('one landlord with two honest tenants is not a question', () => {
    const same = [
      {
        id: 'o',
        applicant_name: 'Bo',
        applicant_phone: '1',
        answers: { 'currentAddress.landlordPhone': '2175550177', 'currentAddress.landlordName': 'Lou Kay' },
      },
    ];
    expect(landlordNumberSeen({ ...app, answers: { ...app.answers, 'references.name': '' } }, same)).toEqual([]);
  });
  it('the landlord before weighs the most, and the number is found, not taken', () => {
    const c = callsFor(app);
    const by = (id) => c.find((x) => x.id === id);
    expect(by('landlord-1').why).toMatch(/they may praise them to move them along/);
    expect(by('landlord-2').why).toMatch(/nothing to gain now/);
    expect(by('owner-1').questions.map((q) => q.id)).toContain('owner-phone');
    expect(by('landlord-1').questions.map((q) => q.id)).toEqual(expect.arrayContaining(['beds', 'now']));
  });
});

describe('the old form', () => {
  it('says they are here and there is nothing to upload', async () => {
    await show(<PastApplications here={[{ created_at: '2026-03-04T12:00:00Z' }, { created_at: '2020-03-04T12:00:00Z' }]} />);
    expect(host.textContent).toMatch(/all 2 are here.*newest from March 2026\. Nothing to upload/s);
  });
});
