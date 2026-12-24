// DR-2305. Darrell, 2026-12-24: "I'm assuming there's a place for us to actually add all the things... so we can edit
// whatever and we can do what we want... validate that and verify that." Made-up home and tenant.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_LEASE } from '../modules/properties/lease-template.js';
import { fromWords, sectionFrom, sectionText, takenOut, toWords } from '../modules/properties/house-lease.js';
import HouseLease from '../modules/properties/HouseLease.jsx';
import DocumentsDesk from '../modules/properties/DocumentsDesk.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  document.body.innerHTML = '';
  window.localStorage.clear();
  root = null;
});
const HOME = { id: 'r1', slug: 'H1', instance_id: 'i1', address: '1 Sample St', city: 'Danville', state: 'IL', monthly_rent: 1000 };
const TENANT = { id: 't1', instance_id: 'i1', rental_ref: 'H1', tenant_name: 'Ada Sample', monthly_rent: 1000, status: 'active' };
const desk = async (over = {}) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  const filed = [];
  const props = {
    rental: HOME,
    rentals: [HOME],
    tenancy: TENANT,
    today: '2026-12-24',
    canEditLease: true,
    watch: async () => null,
    load: async () => ({ ok: true, applications: [] }),
    loadRecord: async () => ({ ok: true, details: { household: 'Ada' } }),
    loadHouse: async () => ({ ok: true, lease: null }),
    keepOnHome: vi.fn(async () => ({ ok: true })),
    file: async (r) => {
      filed.push(decodeURIComponent(r.storage_path));
      return { ok: true };
    },
    ...over,
  };
  await act(async () => root.render(<DocumentsDesk {...props} />));
  await act(async () => {});
  return { filed, props };
};
const button = (w) => [...host.querySelectorAll('button')].find((b) => b.textContent.startsWith(w));
const press = (el) => act(async () => el.click());
const openLease = () =>
  press([...host.querySelectorAll('[data-testid="documents-desk"] > div')].find((d) => d.textContent.startsWith('Residential lease')).querySelector('button'));
const page = () => host.querySelector('[data-testid="document-page"]').textContent;
const own = (words) => [...DEFAULT_LEASE, { heading: '18. Our own rule', clauses: [words] }];

describe('the words go out and come back', () => {
  it('every clause of the standard lease reads in plain words and saves back exactly', () => {
    for (const s of DEFAULT_LEASE) {
      expect(sectionText(s), s.heading).not.toMatch(/\{\{/);
      expect(sectionFrom(s.heading, sectionText(s)).clauses, s.heading).toEqual([...s.clauses]);
    }
    expect(toWords('Rent is {{rent}}.')).toBe('Rent is [Monthly rent].');
    expect(fromWords('Rent is [monthly rent].')).toBe('Rent is {{rent}}.');
    expect(fromWords('A box [like this] stays.')).toBe('A box [like this] stays.');
  });
  it('says what an edit took out that a lease needs', () => {
    expect(takenOut(DEFAULT_LEASE)).toEqual([]);
    expect(takenOut([{ heading: 'x', clauses: ['Rent is {{rent}}.'] }])).toContain('Security deposit');
  });
});

describe('our own lease is the one that prints', () => {
  it('a saved lease and saved terms are used; with none saved, the standard one is', async () => {
    await desk({
      loadHouse: async () => ({ ok: true, lease: { body: own('No fireworks at [the home].'), terms: { lateFee: '5%', guestDays: '7' }, at: '2026-12-24' } }),
    });
    await openLease();
    expect(page()).toContain('No fireworks');
    expect(page()).toContain('$50.00 (5% of the monthly rent)');
    expect(page()).toContain('longer than 7 consecutive days');
    await act(async () => root.unmount());
    host.remove();
    await desk();
    await openLease();
    expect(page()).not.toContain('No fireworks');
    expect(page()).toContain('$100.00 (10% of the monthly rent)');
  });

  it('when it cannot be read, he is told, never handed the standard one in silence', async () => {
    await desk({ loadHouse: async () => ({ ok: false }) });
    expect(host.querySelector('[data-testid="house-lease-unread"]').textContent).toContain('Your own lease could not be read');
    expect(host.querySelector('[data-testid="our-lease"]')).toBeNull();
  });

  it('only the owner is given the editor', async () => {
    await desk({ canEditLease: false });
    expect(host.querySelector('[data-testid="our-lease"]')).toBeNull();
  });
});

describe('changing it', () => {
  const type = (el, v) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  it('he changes a paragraph and a term in plain words, and a failed save keeps his writing', async () => {
    const save = vi.fn().mockResolvedValueOnce({ ok: false, error: 'no signal' }).mockResolvedValue({ ok: true });
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    const onSaved = vi.fn();
    await act(async () => root.render(<HouseLease instanceId="i1" save={save} onSaved={onSaved} />));
    expect(host.textContent).toContain('This is the standard lease.');
    const rent = host.querySelector('textarea[aria-label="3. Rent"]');
    await type(rent, `${rent.value}\n\nWe take [Monthly rent] by mail too.`);
    await type([...host.querySelectorAll('label')].find((l) => l.textContent.includes('Late fee')).querySelector('input'), '8%');
    await press(button('Save our lease'));
    expect(host.querySelector('[role="alert"]').textContent).toContain('Everything you wrote is still here');
    expect(rent.value).toContain('by mail too');
    await press(button('Save our lease'));
    const kept = save.mock.calls[1][0];
    expect(kept.terms).toEqual({ lateFee: '8%' });
    expect(kept.body.find((x) => x.heading === '3. Rent').clauses.pop()).toBe('We take {{rent}} by mail too.');
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
  it('saving only a term leaves the words standard, so later fixes to them still reach us', async () => {
    const save = vi.fn(async () => ({ ok: true }));
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    await act(async () => root.render(<HouseLease instanceId="i1" save={save} />));
    await press(button('Save our lease'));
    expect(save.mock.calls[0][0].body).toBeNull();
  });
});

describe('the lease hands off to the home', () => {
  it('filing it puts its days and deposit on the home, so nobody types them twice', async () => {
    const { filed, props } = await desk();
    await openLease();
    await press(button('File it'));
    expect(filed).toHaveLength(1);
    expect(props.keepOnHome).toHaveBeenCalledWith('t1', { lease_start: '2026-12-24', lease_end: '2027-12-23', deposit: 1000 }, expect.anything());
  });
  it('a deposit already on record is never changed by a paper', async () => {
    const { props } = await desk({ tenancy: { ...TENANT, deposit: 700, lease_start: '2026-12-24', lease_end: '2027-12-23' } });
    await openLease();
    await press(button('File it'));
    expect(props.keepOnHome).not.toHaveBeenCalled();
  });
});
