// =============================================================================
// ONE LINK, ONE PAGE, AND THEY ARE IN (DR-2246)
// =============================================================================
// Darrell 2026-12-23: "our users can interact with it without having any issues
// or even needing anything from us. It should be self-explanatory and obvious."
// The database half is proven on a real PostgreSQL (0358-tenant-form-smoke.sql).
// =============================================================================
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import TenantForm from '../modules/properties/TenantForm.jsx';
import TenantForms from '../modules/properties/TenantForms.jsx';
import {
  DETAIL_FIELDS,
  applicationText,
  boardStatement,
  detailsFrom,
  homesBoard,
  readHomeTarget,
  tenantFormText,
  tenantFormUrl,
} from '../modules/properties/tenant-form.js';
import { openLogin, readyToText, tenancyFor } from '../modules/properties/tenant-form-cloud.js';
import { tenantFormArrivals } from '../lib/arrivals.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const HOME = '00000000-0000-4000-c000-00000000aaaa';
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  host?.remove();
  root = host = null;
});
const at = (id) => host.querySelector(`[data-testid="${id}"]`);
const button = (words) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(words));
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
const fillMe = async () => {
  await type(at('home-first'), 'Sample');
  await type(at('home-last'), 'Tenant');
  await type(at('home-phone'), '217-555-0100');
  await type(at('home-pin'), '123456');
};
const io = (over = {}) => ({
  openLogin: vi.fn(async () => ({ ok: true })),
  submitTenantForm: vi.fn(async () => ({ ok: true, state: 'in' })),
  myFormStatus: async () => ({ ok: true, state: 'none' }),
  loadMyLandlordSeat: async () => ({ ok: true, seat: null }),
  ...over,
});

describe('the link', () => {
  it('names one home and nothing about who lives there; junk opens nothing', () => {
    const url = tenantFormUrl(HOME);
    expect(url).toBe(`https://poetech.us/properties/?home=${HOME}`);
    expect(readHomeTarget(new URL(url).search)).toBe(HOME);
    expect(readHomeTarget('?home=javascript:alert(1)')).toBeNull();
    expect(tenantFormText({ name: 'Sample Tenant', place: '1 Sample Way', rentalId: HOME })).toMatch(/^Hi Sample, .*1 Sample Way.*\?home=/);
    expect(applicationText({ rentalId: HOME })).toContain(`?apply=${HOME}`);
  });
  it('the page and the database ask the same questions, and never for an SSN or a bank account', () => {
    const sql = readFileSync(resolve(__dirname, '../../../infra/supabase/migrations-auto/0358-the-tenant-form.sql'), 'utf8');
    const kept = sql
      .match(/unnest\(ARRAY\[([^\]]+)\]\) AS k/)[1]
      .match(/'(\w+)'/g)
      .map((k) => k.slice(1, -1));
    expect(DETAIL_FIELDS.map((f) => f.key)).toEqual(kept);
    expect(DETAIL_FIELDS.map((f) => f.label).join(' ')).not.toMatch(/social|license|routing|account number/i);
    expect(detailsFrom({ pets: ' a cat ', ssn: '000', vehicles: '' })).toEqual({ pets: 'a cat' });
  });
});

describe('the tenant', () => {
  it('fills it in, presses Send once, and is in', async () => {
    const cloud = io();
    const open = vi.fn();
    await show(<TenantForm rentalId={HOME} io={cloud} onOpenApp={open} />);
    await press(at('tenant-form-send'));
    expect(at('tenant-form-missing').textContent).toBe('Still needed: your first name, your last name, your 10-digit cell number, a 6-digit PIN.');
    await fillMe();
    await type(at('home-pets'), 'One cat');
    await press(at('tenant-form-send'));
    expect(at('sign-needed').textContent).toMatch(/Check the box/);
    expect(cloud.submitTenantForm).not.toHaveBeenCalled();
    await press(host.querySelector('[data-field="sign.yes"]'));
    await press(at('tenant-form-send'));
    expect(cloud.submitTenantForm.mock.calls[0][0].signed).toMatch(/^I, Sample .* sign this form about my home\..*in court/);
    expect(at('keep-copy')).toBeTruthy();
    expect(cloud.openLogin).toHaveBeenCalledTimes(1);
    expect(cloud.submitTenantForm.mock.calls[0][0]).toMatchObject({ rentalId: HOME, first: 'Sample', details: { pets: 'One cat' } });
    expect(at('tenant-form-in').textContent).toContain('You are in');
    await press(button('Open my home'));
    expect(open).toHaveBeenCalled();
  });
  it('keeps every answer when a send fails, says why in words, and sends again', async () => {
    let n = 0;
    const cloud = io({ openLogin: async () => (n++ ? { ok: true } : { ok: false, reason: 'pin' }) });
    await show(<TenantForm rentalId={HOME} io={cloud} />);
    await fillMe();
    await press(host.querySelector('[data-field="sign.yes"]'));
    await press(at('tenant-form-send'));
    expect(at('tenant-form-failed').textContent).toMatch(/PIN you chose before.*still here/);
    expect(at('home-first').value).toBe('Sample');
    await press(at('tenant-form-send'));
    expect(at('tenant-form-in')).toBeTruthy();
  });
  it('is told plainly when it waits for a yes, and again on coming back', async () => {
    await show(<TenantForm rentalId={HOME} session={{ user: { id: 'u' } }} io={io({ myFormStatus: async () => ({ ok: true, state: 'pending' }) })} />);
    expect(at('tenant-form-waiting').textContent).toContain('Nothing else is needed from you');
  });
  it('a landlord opening his own link cannot become a tenant', async () => {
    await show(
      <TenantForm rentalId={HOME} session={{ user: { id: 'u' } }} io={io({ loadMyLandlordSeat: async () => ({ ok: true, seat: { instance_id: 'i' } }) })} />
    );
    expect(at('tenant-form-landlord')).toBeTruthy();
    expect(at('tenant-form-send')).toBeNull();
  });
  it('a number that already has a login opens with its own PIN; a wrong PIN is said as one', async () => {
    const taken = async () => ({ data: {}, error: { message: 'User already registered' } });
    const signIn = async (_, pin) => (pin === '123456' ? { data: { session: {} } } : { data: {}, error: { message: 'Invalid login credentials' } });
    expect((await openLogin({ phone: 'p', pin: '123456' }, { signUp: taken, signIn })).ok).toBe(true);
    expect((await openLogin({ phone: 'p', pin: '000000' }, { signUp: taken, signIn })).reason).toBe('pin');
  });
});

describe('the landlord', () => {
  const rentals = [
    { id: HOME, slug: 'A', instance_id: 'i', display_name: '1 Sample Way', status: 'occupied', tenant_name: 'Sample Tenant', monthly_rent: 900 },
    { id: 'b', slug: 'B', instance_id: 'i', display_name: '2 Sample Way', status: 'vacant', listed_at: '2026-12-01' },
    { id: 'c', slug: 'C', instance_id: 'i', display_name: '3 Sample Way', status: 'occupied' },
  ];
  const doors = [{ id: 't3', instance_id: 'i', rental_ref: 'C', status: 'active', tenant_name: 'Other Tenant', tenant_phone: '2175550199' }];

  it('sees each lived-in home once, the one waiting for him first', () => {
    const rows = homesBoard({ rentals, doors, requests: [{ id: 'q', rental_id: 'c', status: 'pending', first_name: 'Other', last_name: 'Tenant' }] });
    expect(rows.map((r) => [r.place, r.stands])).toEqual([
      ['3 Sample Way', 'waiting'],
      ['1 Sample Way', 'not-sent'],
    ]);
    expect(boardStatement(rows)).toBe('0 of 2 filled in. 1 waiting for your yes. 1 not sent yet.');
  });
  it('texting a home with no tenancy on file makes one, live, for the person who lives there', async () => {
    const io2 = {
      createTenancy: vi.fn(async (row) => ({ ok: true, row: { id: 'new', ...row } })),
      updateTenancy: vi.fn(),
      inviteToProperties: vi.fn(async () => ({ ok: true })),
    };
    const [row] = homesBoard({ rentals, doors: [] }).filter((r) => r.id === HOME);
    expect((await readyToText({ row, phone: '2175550100' }, io2)).ok).toBe(true);
    expect(io2.createTenancy.mock.calls[0][0]).toMatchObject({ status: 'active', monthly_rent: 900, rental_ref: 'A' });
    expect(io2.inviteToProperties.mock.calls[0][0]).toMatchObject({ roleLabel: 'tenant', phone: '2175550100', tenancyId: 'new', displayName: 'Sample Tenant' });
  });
  it('never makes a second tenancy for the tenant already named on the door', async () => {
    const io2 = { createTenancy: vi.fn(), updateTenancy: vi.fn() };
    const r = await tenancyFor({ rental: rentals[2], door: { ...doors[0], tenant_phone: null }, name: 'Other Tenant', phone: '2175550199' }, io2);
    expect([r.ok, r.door.id, io2.createTenancy.mock.calls.length]).toEqual([true, 't3', 0]);
  });
  it('says yes, and the yes goes to the tenancy on that home', async () => {
    const decideTenantForm = vi.fn(async () => ({ ok: true }));
    const cloud = {
      loadTenantForms: async () => ({
        ok: true,
        details: [],
        requests: [{ id: 'q', rental_id: 'c', status: 'pending', first_name: 'Other', last_name: 'Tenant', phone: '2175550199', details: { pets: 'dog' } }],
      }),
      decideTenantForm,
    };
    await show(<TenantForms rentals={rentals} doors={doors} io={cloud} />);
    expect(host.textContent).toContain('are not in your records');
    await press(button('Yes, let them in'));
    expect(decideTenantForm.mock.calls[0][0]).toMatchObject({ requestId: 'q', decision: 'approved', tenancyId: 't3' });
    expect(at('send-an-application').textContent).toContain('2 Sample Way');
  });
  it('a read that failed is never shown as nobody', async () => {
    await show(<TenantForms rentals={rentals} doors={doors} io={{ loadTenantForms: async () => ({ ok: false, reason: 'read-failed' }) }} />);
    expect(host.textContent).toContain('not the same as there being none');
  });
  it('the bell tells him when one waits and when one is in, and not about his own yes', () => {
    const rows = [
      { id: '1', status: 'pending' },
      { id: '2', status: 'approved', decided_by: null },
      { id: '3', status: 'approved', decided_by: 'me' },
      { id: '4', status: 'denied' },
    ];
    expect(tenantFormArrivals(rows).map((r) => r.id)).toEqual(['tenant-form-new:1', 'tenant-form-new:2']);
  });
});
