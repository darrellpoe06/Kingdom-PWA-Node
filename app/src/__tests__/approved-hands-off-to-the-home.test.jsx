// DR-2303, handoff: rental-applications -> tenant-form. Darrell, 2026-12-24: "Integration gaps... why? Fix that!" and
// "Handoffs are the new standard". An approved applicant's own answers land on the home. Made-up people.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { moveIn } from '../modules/properties/tenant-form-cloud.js';
import ApplicationsTab from '../modules/properties/ApplicationsTab.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  document.body.innerHTML = '';
  root = null;
});
const HOME = { id: 'r1', slug: 'H1', instance_id: 'i1', address: '1 Sample St', display_name: '1 Sample St', monthly_rent: 900, listed_at: '2026-12-01' };
const APP = {
  id: 'a1',
  rental_id: 'r1',
  status: 'approved',
  applicant_name: 'Ada Sample',
  applicant_phone: '217-555-0101',
  applicant_email: 'ada@sample.test',
  created_at: '2026-12-20T12:00:00Z',
  answers: { 'emergency.name': 'Bo Sample', 'emergency.phone': '217-555-0102', 'pets.hasPets': 'no' },
};
const io = (over = {}) => ({
  createTenancy: vi.fn(async (row) => ({ ok: true, row: { id: 't1', instance_id: 'i1', ...row } })),
  updateTenancy: vi.fn(async (id, patch) => ({ ok: true, row: { id, ...patch } })),
  saveTenancyDetails: vi.fn(async () => ({ ok: true })),
  inviteToProperties: vi.fn(async () => ({ ok: true })),
  updateRental: vi.fn(async () => ({ ok: true })),
  ...over,
});

describe('an approval is carried into the home', () => {
  it('the tenancy, their answers, their invitation and the ad: nothing is typed twice', async () => {
    const x = io();
    const r = await moveIn({ app: APP, rental: HOME }, x);
    expect(r).toMatchObject({ ok: true, left: [] });
    expect(x.createTenancy.mock.calls[0][0]).toMatchObject({ tenant_name: 'Ada Sample', rental_ref: 'H1', status: 'active', monthly_rent: 900 });
    expect(x.saveTenancyDetails).toHaveBeenCalledWith(
      't1',
      expect.objectContaining({ emergencyName: 'Bo Sample', emergencyPhone: '217-555-0102', pets: 'No' })
    );
    expect(x.inviteToProperties.mock.calls[0][0]).toMatchObject({ phone: '217-555-0101', roleLabel: 'tenant', tenancyId: 't1' });
    expect(x.updateRental).toHaveBeenCalledWith('r1', { listed_at: null }, expect.anything());
  });

  it('someone still living there is never written over', async () => {
    const x = io();
    const r = await moveIn({ app: APP, rental: HOME, door: { id: 't0', tenant_name: 'Cy Still Here', status: 'active' } }, x);
    expect(r.ok).toBe(false);
    expect(r.error).toContain('Cy Still Here is still on this home');
    for (const f of Object.values(x)) expect(f).not.toHaveBeenCalled();
  });

  it('a step that fails is named, and the rest still land', async () => {
    const r = await moveIn({ app: APP, rental: HOME }, io({ inviteToProperties: vi.fn(async () => ({ ok: false })) }));
    expect(r).toMatchObject({ ok: true, left: ['their invitation was not made'] });
  });

  it('the button is there for an approved applicant, and gone once they live there', async () => {
    const move = vi.fn(async () => ({ ok: true, left: [] }));
    const show = async (tenancies) => {
      host = document.body.appendChild(document.createElement('div'));
      root = createRoot(host);
      const cloud = { loadApplications: async () => ({ ok: true, applications: [APP] }), patchApplication: async () => ({ ok: true }), moveIn: move };
      await act(async () => root.render(<ApplicationsTab rentals={[HOME]} tenancies={tenancies} canBringIn io={cloud} />));
      await act(async () => new Promise((r) => setTimeout(r, 0)));
      const row = [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Ada Sample'));
      if (row) await act(async () => row.click());
      return [...host.querySelectorAll('button')].find((b) => b.textContent.includes('set up the home'));
    };
    const button = await show([]);
    await act(async () => button.click());
    expect(move).toHaveBeenCalledWith(expect.objectContaining({ app: expect.objectContaining(APP), rental: HOME, door: null }));
    expect(host.textContent).toContain('Their lease is ready under Documents');
    await act(async () => root.unmount());
    expect(await show([{ id: 't1', rental_ref: 'H1', instance_id: 'i1', status: 'active', tenant_name: 'Ada Sample' }])).toBeUndefined();
  });
});
