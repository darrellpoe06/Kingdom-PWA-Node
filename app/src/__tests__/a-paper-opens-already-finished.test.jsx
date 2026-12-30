// DR-2292. Darrell, 2026-12-24, over a lease that printed "[leaseStart] and ends
// on [leaseEnd]": "why not the date we are in currently as a default unless it
// is from the past?" and "We have all this data that's useful". Made-up people.
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import DocumentsDesk from '../modules/properties/DocumentsDesk.jsx';
import { DOCUMENT_IDS, buildDocument } from '../modules/properties/documents.js';
import { RecordPayment } from '../modules/properties/DoorMoney.jsx';
import { leaseDates, sayDate, wholeName, yearFrom, lateFeeFor } from '../modules/properties/document-defaults.js';
import { fillPlan } from '../modules/properties/past-applications.js';
import { fillFromApplication } from '../modules/properties/tenant-form-cloud.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const TODAY = '2026-12-24';
const HOME = { id: 'h1', slug: 'h1', instance_id: 'i', address: '1 Oak Street', city: 'Danville', state: 'IL', monthly_rent: 900 };
const TENANCY = {
  id: 't1',
  instance_id: 'i',
  rental_ref: 'h1',
  tenant_name: 'Ada',
  tenant_phone: '2175550100',
  monthly_rent: 900,
  deposit: 900,
  status: 'active',
};
const APP = {
  id: 'a1',
  rental_id: 'h1',
  applicant_name: 'Ada Sample',
  applicant_phone: '(217) 555-0100',
  created_at: '2023-12-22T12:00:00Z',
  answers: {},
  imported_from: 'past-form',
};
const DETAILS = { household: 'Ada and two children', movedIn: '2024-01-05', pets: 'No' };

describe('which day', () => {
  it('a lease still running keeps its own days; none, or one that ended, starts today for a year', () => {
    expect(leaseDates({ tenancy: { lease_start: '2026-02-01', lease_end: '2027-01-31' }, today: TODAY })).toMatchObject({
      start: '2026-02-01',
      end: '2027-01-31',
    });
    const none = leaseDates({ tenancy: {}, details: DETAILS, today: TODAY });
    expect(none).toMatchObject({ start: TODAY, end: '2027-12-23' });
    expect(none.why).toMatch(/moved in January 5, 2024/);
    const past = leaseDates({ tenancy: { lease_start: '2024-01-05', lease_end: '2025-01-04' }, today: TODAY });
    expect(past.start).toBe(TODAY);
    expect(past.why).toMatch(/ended January 4, 2025/);
    expect(yearFrom('2027-03-01')).toBe('2028-02-29');
    expect(sayDate('2026-01-01')).toBe('January 1, 2026');
  });
  it('a walk through the home is dated the day it was, and never a day nobody said (DR-2320)', () => {
    const line = (id, tenancy, details) => buildDocument(id, { door: HOME, tenancy, details, today: TODAY }).lines.join('\n');
    expect(line('move-in-condition', { ...TENANCY }, DETAILS)).toMatch(/Moved in: January 5, 2024/);
    expect(line('move-in-condition', { ...TENANCY }, {})).toMatch(/Moved in: \[day they moved in\]/);
    expect(line('move-out-deposit', { ...TENANCY, lease_end: '2026-06-30' }, {})).toMatch(/Moved out: \[day they moved out\]/);
    expect(line('move-out-deposit', { ...TENANCY, status: 'ended', lease_end: '2026-06-30' }, {})).toMatch(/Moved out: June 30, 2026/);
  });
});

describe('the whole name', () => {
  it('a first name is finished from their own application, and never from another person’s', async () => {
    const tenant = { rentalId: 'h1', phone: '2175550100' };
    expect(wholeName('Ada', tenant, [APP])).toBe('Ada Sample');
    expect(wholeName('Ada', { rentalId: 'other', phone: '' }, [APP])).toBe('Ada');
    expect(wholeName('Ada Smith', tenant, [APP])).toBe('Ada Smith');
    const row = { id: 'h1', name: 'Ada', phone: '2175550100', door: TENANCY, answers: {}, stands: 'filled' };
    expect(fillPlan([row], [APP])).toHaveLength(1);
    let wrote;
    await fillFromApplication(
      { row, app: APP },
      { updateTenancy: async (_, p) => ((wrote = p), { ok: true }), saveTenancyDetails: async () => ({ ok: true }) }
    );
    expect(wrote.tenant_name).toBe('Ada Sample');
  });
});

let root;
beforeEach(() => window.localStorage.clear());
afterEach(async () => {
  await act(async () => root?.unmount());
  document.body.innerHTML = '';
});
const desk = async (over = {}) => {
  const box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  const filed = [];
  await act(async () =>
    root.render(
      <DocumentsDesk
        rental={HOME}
        rentals={[HOME]}
        tenancy={TENANCY}
        today={TODAY}
        watch={async () => null}
        load={async () => ({ ok: true, applications: [APP] })}
        loadRecord={async () => ({ ok: true, details: DETAILS })}
        file={async (r) => (filed.push(decodeURIComponent(r.storage_path)), { ok: true })}
        {...over}
      />
    )
  );
  await act(async () => {});
  return { box, filed };
};
const open = (box, title) =>
  act(async () =>
    [...box.querySelectorAll('[data-testid="documents-desk"] > div')]
      .find((d) => d.textContent.startsWith(title))
      .querySelector('button')
      .click()
  );
const page = (box) => box.querySelector('[data-testid="document-page"]').textContent;
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });

describe('on his screen', () => {
  it('the lease opens with her whole name, who lives there and real days', async () => {
    const { box, filed } = await desk();
    await open(box, 'Residential lease');
    expect(page(box)).toMatch(/and Ada Sample \("Tenant"\)/);
    expect(page(box)).toMatch(/as their residence: Ada and two children\./);
    expect(page(box)).toMatch(/begins on December 24, 2026 and ends on December 23, 2027/);
    const [first] = box.querySelectorAll('[data-testid="lease-days"] input');
    await type(first, '2027-01-01');
    expect(page(box)).toMatch(/begins on January 1, 2027 and ends on December 31, 2027/);
    // "Tenants normally pay for their own utilities!!!!" (Darrell), and one home can differ.
    expect(page(box)).toMatch(/own name: all of them: electricity, gas, water, sewer, trash and internet\./);
    expect(page(box)).toMatch(/Landlord pays for: none\./);
    await type([...box.querySelectorAll('[data-testid="lease-days"] input')][3], 'water');
    expect(page(box)).toMatch(/Landlord pays for: water\./);
    await type(box.querySelector('input[aria-label="Late fee"]'), '$50 after the fifth');
    await act(async () => [...box.querySelectorAll('button')].find((b) => /^File it/.test(b.textContent)).click());
    expect(filed[0]).toMatch(/begins on January 1, 2027/);
    // The house's choice is not asked twice.
    await open(box, 'Residential lease');
    await open(box, 'Residential lease');
    expect(box.querySelector('input[aria-label="Late fee"]').value).toBe('$50 after the fifth');
  });
  // Darrell, 2026-12-24: "We should only have to put in things we don't know... stop making work for humans", and
  // "calculate the 10% and just put it in there."
  it('with the home and tenant on record, the lease asks for nothing', async () => {
    const { box } = await desk();
    await open(box, 'Residential lease');
    expect(box.querySelector('[data-testid="document-blanks"]')).toBeNull();
    const rent = Number(TENANCY.monthly_rent);
    expect(page(box)).toContain(`Security deposit: $${rent.toFixed(2)}`);
    expect(page(box)).toContain(`$${(rent / 10).toFixed(2)} (10% of the monthly rent)`);
    expect(page(box)).not.toMatch(/confirm against/);
    expect(box.querySelector('[data-testid="document-left"]')).toBeNull();
    expect(box.querySelector('[data-testid="document-filled"]').open).toBe(false);
  });
  it('a payment starts at the rent on record, and is recorded only when he presses it', async () => {
    const onRecord = vi.fn(async () => ({ ok: true }));
    const box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => root.render(<RecordPayment onRecord={onRecord} hasTenancy usual={1250} />));
    expect(box.querySelector('[aria-label="Amount received"]').value).toBe('1250');
    expect(onRecord).not.toHaveBeenCalled();
  });
  it('the late fee is worked out from the rent, and his own words are left alone', () => {
    expect(lateFeeFor(1250)).toBe('$125.00 (10% of the monthly rent)');
    expect(lateFeeFor(1000, '10%')).toBe('$100.00 (10% of the monthly rent)');
    expect(lateFeeFor(1000, '$50 after the fifth')).toBe('$50 after the fifth');
    expect(lateFeeFor(null)).toBe('10% of the monthly rent');
  });
  it('no paper ever prints a name only the program knows', async () => {
    const { box } = await desk({ loadRecord: async () => ({ ok: true, details: {} }) });
    for (const b of box.querySelectorAll('[data-testid="documents-desk"] > div button')) {
      await act(async () => b.click());
      const p = box.querySelector('[data-testid="document-page"]');
      if (p)
        expect(p.textContent, b.parentElement.textContent).not.toMatch(
          /\[[a-z]+[A-Z]|\[(deposit|rent|tenant|occupants|property)\]|undefined|null|\d{4}-\d{2}-\d{2}/
        );
    }
  });
  it('every paper carries the day it was written', () => {
    for (const id of DOCUMENT_IDS.filter((x) => x !== 'lease-by-room')) {
      const d = buildDocument(id, { door: HOME, tenancy: TENANCY, application: {}, worker: {}, request: {}, today: TODAY });
      expect(d.lines.join('\n'), id).toContain('Date: December 24, 2026');
    }
  });
});
