// =============================================================================
// THE HISTORY COMES IN, AND THE APPLICANT CAN SEE (DR-2248)
// =============================================================================
// Darrell 2026-12-23: "just the historical data", and "Do they see that it's
// being reviewed when we press that button?" Every person here is made up. The
// database half is proven on a real PostgreSQL (0359-past-applications-smoke.sql).
// =============================================================================
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { applicationsFor, detailsFromApplication, homeNamed, readPastApplications, sentAt, textOfFile } from '../modules/properties/past-applications.js';
import { applicationBoard } from '../modules/properties/applications.js';
import { STANDS_AS, readStatusTarget, statusText, statusUrl } from '../modules/properties/application-status.js';
import { fillFromApplication } from '../modules/properties/tenant-form-cloud.js';
import { applicationArrivals } from '../lib/arrivals.js';
import PastApplications from '../modules/properties/PastApplications.jsx';
import ApplicationStatus from '../modules/properties/ApplicationStatus.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const FOUR = '00000000-0000-4000-c000-00000000a004';
const HOMES = [
  { id: '00000000-0000-4000-c000-00000000a003', instance_id: 'i1', address: '805 North Prospect Avenue', unit: 'Apt 3' },
  { id: FOUR, instance_id: 'i1', address: '805 North Prospect Avenue', unit: 'Apt 4' },
  { id: '00000000-0000-4000-c000-00000000b709', instance_id: 'i1', address: '709 Commercial St.', unit: '' },
];
const CSV = [
  '"Timestamp","PLEASE INCLUDE THE ADDRESS OF THE HOME YOU WOULD LIKE TO RENT.","First Name","Last Name","BIRTH DATE","PHONE NUMBER","Email","CURRENT LANDLORD NAME","LIST ALL NAMES AND BIRTH DATES OF ALL INDIVIDUALS WHO WILL RESIDE IN THIS HOME","PETS?","EMERGENCY CONTACT / RELATION","Have you ever filed for bankruptcy?","Driver\'s License Number"',
  '"2023/03/05 4:33:20 PM CST","805 N. Prospect Apt. 4/Champaign","Sample ","Tenant","1980-12-02","(217) 555-0100","s@example.com","Pat Doe","Sample, 12/2/1980\nChild, 1/1/2015","one cat","Aunt Sample 217-555-0111","No","S000-0000"',
  '"2023/03/05 4:33:20 PM CST","805 N. Prospect Apt. 4/Champaign","Sample ","Tenant","","(217) 555-0100","","","","","","",""',
  '"3/6/2021 9:05:00","805 Prospect","Other","Person","","2175550122","","","","","","",""',
].join('\r\n');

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
const button = (re) => [...host.querySelectorAll('button')].find((b) => re.test(b.textContent));
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));

describe('reading the old form', () => {
  const r = readPastApplications(CSV, HOMES);

  it('one person once, on the day they sent it, at the home they named', () => {
    expect(r.ok).toBe(true);
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0]).toMatchObject({ name: 'Sample Tenant', phone: '(217) 555-0100', sent_at: '2023-03-05T16:33:20-06:00', rental_id: FOUR });
    // Two apartments share that address, so it is not guessed; what they wrote is kept.
    expect(r.rows[1].rental_id).toBe('');
    expect(JSON.stringify(r.rows[1].answers)).toMatch(/805 Prospect/);
  });

  it('PROVEN TO CATCH: no answer is lost, and a license number never leaves the file', () => {
    const a = r.rows[0].answers;
    expect(a['applicant.birthDate']).toBe('1980-12-02');
    expect(a['currentAddress.landlordName']).toBe('Pat Doe');
    expect(a['background.bankruptcy']).toBe('no');
    expect(Object.entries(a).find(([k]) => /RESIDE IN THIS HOME/.test(k))[1]).toMatch(/Child/);
    expect(JSON.stringify(a)).not.toMatch(/S000/);
    expect(r.dropped).toEqual(["Driver's License Number"]);
  });

  it('a file that is not the list says so', () => {
    expect(readPastApplications('a,b\n1,2').ok).toBe(false);
    expect(readPastApplications('First Name,Last Name\n').reason).toMatch(/no answers/);
    expect(sentAt('not a day')).toBeNull();
    expect(sentAt('2023/07/05 12:05:00 AM CDT').iso).toBe('2023-07-05T00:05:00-05:00');
    expect(homeNamed('709 Commercial St./Danville', HOMES).id).toBe(HOMES[2].id);
    expect(homeNamed('somewhere nice', HOMES)).toBeNull();
  });

  it('the .zip a form hands over opens as it is', async () => {
    const name = new TextEncoder().encode('Poe.csv');
    const data = new TextEncoder().encode('First Name\nSample');
    const local = new Uint8Array(30 + name.length + data.length);
    const l = new DataView(local.buffer);
    l.setUint32(0, 0x04034b50, true);
    l.setUint16(26, name.length, true);
    local.set(name, 30);
    local.set(data, 30 + name.length);
    const mid = new Uint8Array(46 + name.length);
    const m = new DataView(mid.buffer);
    m.setUint32(0, 0x02014b50, true);
    m.setUint32(20, data.length, true);
    m.setUint16(28, name.length, true);
    mid.set(name, 46);
    const end = new Uint8Array(22);
    const e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(10, 1, true);
    e.setUint32(16, local.length, true);
    const zip = new Uint8Array([...local, ...mid, ...end]);
    expect(await textOfFile({ arrayBuffer: async () => zip.buffer })).toBe('First Name\nSample');
    expect(await textOfFile({ arrayBuffer: async () => data.buffer })).toBe('First Name\nSample');
  });
});

describe('bringing them in', () => {
  it('nothing is filed until it is pressed, and then it says how many', async () => {
    const importPastApplications = vi.fn(async () => ({ ok: true, added: 1 }));
    await show(<PastApplications rentals={HOMES} io={{ importPastApplications }} />);
    const input = host.querySelector('[data-testid="past-file"]');
    Object.defineProperty(input, 'files', { value: [{ arrayBuffer: async () => new TextEncoder().encode(CSV).buffer }] });
    await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })));
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    expect(host.textContent).toMatch(/2 applications found\. 1 matched/);
    expect(importPastApplications).not.toHaveBeenCalled();
    await press(button(/Bring in 2 applications/));
    expect(importPastApplications.mock.calls[0][0]).toBe('i1');
    expect(host.textContent).toMatch(/1 application brought in\. 1 already here/);
  });

  it('PROVEN TO CATCH: history waits on nobody and rings no bell', () => {
    const past = { id: 'p', status: 'submitted', imported_from: 'past-form', applicant_name: 'Past', created_at: '2021-01-01T00:00:00Z' };
    const now = { id: 'n', status: 'submitted', applicant_name: 'New', created_at: '2026-12-23T00:00:00Z' };
    const board = applicationBoard([past, now], []);
    expect([board.waiting, board.past]).toEqual([1, 1]);
    expect(board.statement).toMatch(/^1 application: 1 waiting/);
    expect(applicationArrivals([past, now]).map((a) => a.id)).toEqual(['application-new:n']);
  });
});

describe('a tenant is not asked twice', () => {
  const [mine, other] = readPastApplications(CSV, HOMES).rows.map((r, i) => ({
    id: `a${i}`,
    applicant_name: r.name,
    applicant_phone: r.phone,
    applicant_email: r.email,
    rental_id: r.rental_id,
    created_at: r.sent_at,
    answers: r.answers,
  }));

  it('theirs is offered first, and says what the form would ask', () => {
    const list = applicationsFor({ id: HOMES[0].id, name: '', phone: '217-555-0100' }, [other, mine]);
    expect(list.map((l) => [l.app.id, l.theirs])).toEqual([
      ['a0', true],
      ['a1', false],
    ]);
    expect(detailsFromApplication(mine)).toMatchObject({ pets: 'one cat', emergencyName: 'Aunt Sample', emergencyPhone: '217-555-0111' });
    expect(detailsFromApplication(mine).household).toMatch(/Child/);
  });

  it('PROVEN TO CATCH: what is already on file is never written over', async () => {
    const io = { updateTenancy: vi.fn(async () => ({ ok: true })), saveTenancyDetails: vi.fn(async () => ({ ok: true })), createTenancy: vi.fn() };
    const row = {
      id: FOUR,
      name: 'Sample Tenant',
      phone: '',
      answers: { pets: 'two dogs' },
      rental: HOMES[1],
      door: { id: 't1', instance_id: 'i1', tenant_name: 'Sample Tenant', tenant_phone: '217-555-0199' },
    };
    expect((await fillFromApplication({ row, app: mine }, io)).ok).toBe(true);
    expect(io.updateTenancy.mock.calls[0][1]).toEqual({ tenant_email: 's@example.com' });
    expect(io.saveTenancyDetails.mock.calls[0][1]).toMatchObject({ pets: 'two dogs', emergencyName: 'Aunt Sample' });
    expect(io.createTenancy).not.toHaveBeenCalled();
  });
});

describe('where an application stands, for the one who sent it', () => {
  const ID = '00000000-0000-4000-d000-00000000aaaa';

  it('the link carries the id and round-trips; junk is nobody', () => {
    expect(readStatusTarget(new URL(statusUrl(ID)).search)).toBe(ID);
    expect(readStatusTarget('?application=1')).toBeNull();
    expect(statusText({ id: ID, applicant_name: 'Sample Tenant' })).toMatch(/^Hi Sample, this is Poe Properties.*application=/);
  });

  it('every mark the landlord can make says something to them', async () => {
    expect(Object.keys(STANDS_AS).sort()).toEqual(['approved', 'declined', 'reviewing', 'submitted', 'waitlisted', 'withdrawn']);
    await show(<ApplicationStatus id={ID} io={{ myApplicationStatus: async () => ({ ok: true, status: 'reviewing', sentAt: '2026-12-23T15:00:00Z' }) }} />);
    expect(host.textContent).toMatch(/Being reviewed/);
  });

  it('an outage is not called a missing application', async () => {
    await show(<ApplicationStatus id={ID} io={{ myApplicationStatus: async () => ({ ok: false }) }} />);
    expect(host.querySelector('[role="alert"]').textContent).toMatch(/has not gone anywhere/);
  });
});
