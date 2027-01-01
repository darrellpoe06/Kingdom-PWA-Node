// @vitest-environment jsdom
// DR-2662. Darrell 2027-01-01: "The latest day anyone can pay rent is on the 5th. After that, there's a late fee. Late fee is 10% of the
// rent, and that's also something that should be obviously itemized and broken down." and "they are to make tenants not want to miss the date".
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RentBill from '../modules/properties/RentBill.jsx';
import { lateFeeFor } from '../modules/properties/document-defaults.js';
import { rentDue } from '../modules/properties/rent-pay.js';
import { billSaid, monthFrom } from '../modules/properties/rent-bill.js';
import { DEFAULT_LEASE } from '../modules/properties/lease-template.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const early = {
  period: '2027-02',
  rent: 900,
  due_on: '2027-02-01',
  last_on: '2027-02-05',
  paid: 0,
  late: false,
  percent: 10,
  fee: 0,
  if_late: 90,
  total: 900,
  left: 900,
  in_lease: true,
  forgiven: false,
};
const late = { ...early, late: true, fee: 90, paid: 400, total: 990, left: 590 };
let host;
let root;
const show = async (bill, props = {}, io = {}) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  const all = {
    loadBill: vi.fn(async () => ({ ok: true, bill })),
    setLateFee: vi.fn(async () => ({ ok: true })),
    forgiveFee: vi.fn(async () => ({ ok: true })),
    everyLeaseSaysIt: vi.fn(async () => ({ ok: true, data: 12 })),
    ...io,
  };
  await act(async () => root.render(createElement(RentBill, { tenancy: { id: 't' }, io: all, ...props })));
  return all;
};
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
const press = (word) => act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(word)).click());

describe('the 5th is the last day', () => {
  it('before the day, a tenant reads what waiting would cost, in dollars', async () => {
    await show(early);
    expect(host.textContent).toContain('Pay by February 5. On February 6, a late fee of $90.00 is added and you would owe $990.00.');
    expect(host.querySelector('[data-testid="late-fee-rule"]')).toBeNull();
  });
  it('after it, the fee is its own line with its arithmetic, and it is in the total', async () => {
    await show(late);
    expect([...host.querySelectorAll('dl > div')].map((d) => d.textContent)).toEqual([
      'Rent for February 2027$900.00',
      'Late fee (10% of $900.00)$90.00',
      'Paid so far−$400.00',
      'Total owed$590.00',
    ]);
    expect(host.textContent).not.toMatch(/Forgive|penalty/i);
  });
  it('the owner can forgive a month, and say every lease carries it, in one press each', async () => {
    const io = await show({ ...late, in_lease: false, total: 900, left: 500, mine: true, most: 10 }, { ownerOf: 'biz' });
    expect(host.textContent).toContain('Not on their bill until you say their lease has it.');
    await press('Forgive this month');
    expect(io.forgiveFee).toHaveBeenCalledWith('t', expect.stringMatching(/^\d{4}-\d{2}$/), true);
    await press('Every tenant');
    expect(io.everyLeaseSaysIt).toHaveBeenCalledWith('biz');
    expect(host.textContent).toContain('Saved for 12 homes.');
  });
  it('in Urbana it says why it is five', async () => {
    await show({ ...late, percent: 5, fee: 45, mine: true, most: 5 });
    expect(host.textContent).toContain('This home is in Urbana.');
    expect([...host.querySelectorAll('select')][1].options).toHaveLength(6);
  });
  it('a bill that did not come says so', async () => {
    await show(null, {}, { loadBill: async () => ({ ok: false }) });
    expect(host.textContent).toContain('did not come');
  });
  it('the lease, the payment box and the words agree with it', async () => {
    await show(early);
    expect(lateFeeFor(900)).toBe('$90.00 (10% of the monthly rent)');
    expect(lateFeeFor(900, '', 'Urbana')).toBe('$45.00 (5% of the monthly rent)');
    expect(DEFAULT_LEASE[0].clauses.find((c) => c.startsWith('Late fee'))).toContain('by the 5th');
    expect(rentDue({ monthlyRent: 900, rent: [{ for_period: '2027-02', status: 'confirmed', amount: 900 }], period: '2027-02', fee: 90 }).remaining).toBe(90);
    expect(billSaid({ ...late, left: 0 })).toBe('Paid in full.');
    expect([monthFrom('2027-01', -1), monthFrom('2026-12', 1)]).toEqual(['2026-12', '2027-01']);
  });
});
