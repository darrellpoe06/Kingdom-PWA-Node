// A landlord brings in their records (DR-2316). Real Excel and CSV files are made
// here and read back, as a landlord's own would be.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import * as XLSX from 'xlsx';
import { addressParts, dayOf, moneyOf, monthOf, planImport, sheetsOf } from '../modules/properties/bring-records.js';
import BringRecords from '../modules/properties/BringRecords.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const excel = (tabs, name = 'My rentals.xlsx') => {
  const wb = XLSX.utils.book_new();
  for (const [t, rows] of Object.entries(tabs)) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), t);
  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  return { name, arrayBuffer: async () => bytes };
};
const csv = (text, name = 'export.csv') => ({ name, arrayBuffer: async () => new TextEncoder().encode(text).buffer });
const of = (p, kind) => p.rows.filter((r) => r.kind === kind);

describe('what people write, understood', () => {
  it('days, months, money and addresses', () => {
    expect(['3/2/2026', '2026-03-02', 'March 2, 2026', '2-Mar-26', 46083].map(dayOf)).toEqual(Array(5).fill('2026-03-02'));
    expect(['', 'n/a', '13/45/2026', 12].map(dayOf)).toEqual(['', '', '', '']);
    expect(['March 2026', 'Mar-26', '2026-03', '3/2026'].map(monthOf)).toEqual(Array(4).fill('2026-03'));
    expect(['$1,250.00', '900/month', 875.5, '($50.00)', '-20', 'late', 0].map(moneyOf)).toEqual(['1250', '900', '875.5', '', '', '', '']);
    expect(addressParts('805 N Prospect Ave Apt 2, Champaign, IL 61820')).toEqual({
      address: '805 N Prospect Ave',
      unit: 'Apt 2',
      city: 'Champaign',
      state: 'IL',
      zip: '61820',
    });
    expect(addressParts('12 Elm St #3')).toMatchObject({ address: '12 Elm St', unit: 'Apt 3' });
    expect(addressParts('12 Elm St', 'B')).toMatchObject({ address: '12 Elm St', unit: 'Apt B' });
    expect(addressParts('1508 Highland Holly')).toMatchObject({ address: '1508 Highland Holly', unit: '', city: '' });
  });
});

describe('a landlord’s workbook, as it is', () => {
  const book = () =>
    excel({
      'Rent Roll': [
        ['Smith Rentals 2026'],
        [],
        ['Property Address', 'Unit', 'City', 'State', 'Tenant Name', 'Cell', 'Move In', 'Lease End', 'Rent', 'Security Deposit', 'SSN', 'Pets'],
        ['12 Elm St', '1', 'Urbana', 'IL', 'Ann Lee', '217-555-0100', 45658, '12/31/2026', '$900', 900, '123-45-6789', 'One cat'],
        ['12 Elm St', '2', 'Urbana', 'IL', 'VACANT', '', '', '', 850, '', '', ''],
        ['40 Oak Ave', '', 'Urbana', 'IL', 'Bo Ray', '', '1/1/2023', '12/31/2024', 700, 700, '', ''],
        ['40 Oak Ave', '', 'Urbana', 'IL', 'Cy Poe', '', '1/1/2025', '', 750, 750, '', ''],
        ['Total', '', '', '', '', '', '', '', 3200, '', '', ''],
      ],
      Payments: [
        ['Date', 'Tenant', 'Amount Paid', 'Method'],
        ['3/1/2026', 'Ann Lee', 900, 'Zelle'],
        ['3/1/2026', 'Ann Lee', 900, 'Zelle'],
        ['3/3/2026', 'Somebody Else', 500, 'Cash'],
        ['3/4/2026', 'Cy Poe', '', ''],
      ],
      Repairs: [
        ['Property', 'Unit', 'Repair', 'Date', 'Cost', 'Status'],
        ['40 Oak Ave', '', 'New water heater', '8/1/2024', 1200, 'Done'],
        ['12 Elm St', '1', 'Leaky sink', '12/1/2026', '', 'Open'],
      ],
      Recipes: [
        ['Soup', 'Bread'],
        ['a', 'b'],
      ],
    });

  it('PROVEN TO CATCH: each list is known for what it is, under a title line, and every line lands or says why not', async () => {
    const sheets = await sheetsOf(book());
    expect(sheets.map((s) => s.kind)).toEqual(['homes', 'payments', 'repairs', 'skip']);
    const p = planImport(sheets, { today: '2026-12-24' });
    expect(of(p, 'home').map((h) => [h.home, h.name])).toEqual([
      ['r-12elmstapt1', '12 Elm St Apt 1'],
      ['r-12elmstapt2', '12 Elm St Apt 2'],
      ['r-40oakave', '40 Oak Ave'],
    ]);
    expect(of(p, 'tenant').map((t) => [t.name, t.start, t.rent, t.ended])).toEqual([
      ['Ann Lee', '2025-01-01', '900', false],
      ['Bo Ray', '2023-01-01', '700', true],
      ['Cy Poe', '2025-01-01', '750', false],
    ]);
    expect(of(p, 'payment').map((x) => [x.home, x.on, x.amount])).toEqual([
      ['r-12elmstapt1', '2026-03-01', '900'],
      ['r-12elmstapt1', '2026-03-01', '900'],
    ]);
    expect(new Set(of(p, 'payment').map((x) => x.key)).size, 'two alike are two payments').toBe(2);
    expect(of(p, 'repair').map((x) => [x.title, x.open, x.detail])).toEqual([
      ['New water heater', false, 'Cost: 1200'],
      ['Leaky sink', true, ''],
    ]);
    expect(p.leftOut.map((x) => [x.sheet, x.line])).toEqual([
      ['Payments', 4],
      ['Payments', 5],
    ]);
    expect(p.leftOut[0].why).toContain('Somebody Else');
  });
  it('a Social Security number never leaves the device; what has no place is kept as a note', async () => {
    const p = planImport(await sheetsOf(book()));
    expect(JSON.stringify(p.rows)).not.toContain('123-45-6789');
    expect(of(p, 'tenant')[0].more).toBe('Pets: One cat');
  });
  it('a home already here is found, not made again; the same file reads to the same keys', async () => {
    const rentals = [{ id: 'u1', slug: 'my-elm', address: '12 Elm Street', unit: 'Apt 1' }];
    const p = planImport(await sheetsOf(book()), { rentals });
    expect(of(p, 'home')[0]).toMatchObject({ home: 'my-elm', isNew: false });
    expect(of(p, 'payment')[0].home).toBe('my-elm');
    expect(p.rows.map((r) => r.key)).toEqual(planImport(await sheetsOf(book()), { rentals }).rows.map((r) => r.key));
  });
  it('a plain CSV with one address column, as other apps export it', async () => {
    const [s] = await sheetsOf(
      csv('Property,Resident,Lease Start,Lease End,Rent\n"9 Pine Rd Apt 4, Champaign, IL 61820",Di Fox,2026-02-01,2027-01-31,"$1,100.00"\n')
    );
    const p = planImport([s]);
    expect(of(p, 'home')[0]).toMatchObject({ address: '9 Pine Rd', unit: 'Apt 4', city: 'Champaign', state: 'IL', zip: '61820' });
    expect(of(p, 'tenant')[0]).toMatchObject({ name: 'Di Fox', start: '2026-02-01', end: '2027-01-31', rent: '1100' });
  });
});

let box;
let root;
const wait = async () => {
  for (let i = 0; i < 20; i += 1)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
afterEach(() => {
  if (root) act(() => root.unmount());
  box?.remove();
  root = box = null;
});
const mount = async (props) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  await act(async () => {
    root = createRoot(box);
    root.render(createElement(BringRecords, props));
  });
  await wait();
};
const give = async (file) => {
  const input = at('bring-file');
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  await act(async () => {
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await wait();
};

describe('the page', () => {
  const ops = () => ({
    broughtIn: vi.fn(async () => ({ ok: true, data: [{ id: 'i1', file_name: 'old.xlsx', counts: { home: 2 }, brought_at: '2026-12-24T12:00:00Z' }] })),
    bringIn: vi.fn(async () => ({ ok: true, data: { added: { home: 1, tenant: 1, payment: 0, repair: 0 }, same: {}, left_out: [] } })),
    takeOut: vi.fn(async () => ({ ok: true, data: { gone: 2, kept: 1 } })),
  });
  const file = () =>
    excel({
      Homes: [
        ['Address', 'Tenant', 'Rent', 'Wage'],
        ['1 Way', 'Ed Orr', 500, 700],
      ],
    });
  it('a new landlord with no homes yet: found in words, filed only on the press', async () => {
    const o = ops();
    const onDone = vi.fn();
    await mount({ instanceId: 'mine', ops: o, onDone });
    await give(file());
    expect(at('bring-found').textContent).toContain('1 new home, 1 tenant');
    expect(o.bringIn).not.toHaveBeenCalled();
    await act(async () => {
      at('bring-go').click();
    });
    await wait();
    expect(o.bringIn.mock.calls[0].slice(0, 2)).toEqual(['mine', 'My rentals.xlsx']);
    expect(at('bring-said').textContent).toContain('1 home, 1 tenant');
    expect(onDone).toHaveBeenCalled();
  });
  it('a column read wrong is corrected in place, and a file is taken back out after a second yes', async () => {
    const o = ops();
    await mount({ instanceId: 'mine', ops: o });
    await give(file());
    await act(async () => {
      at('sheet-columns').click();
    });
    const col = at('column-3');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(col, 'rent');
      col.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(at('bring-found').textContent).toContain('$700 a month');
    await act(async () => {
      at('undo').click();
    });
    expect(o.takeOut).not.toHaveBeenCalled();
    await act(async () => {
      at('undo-yes').click();
    });
    await wait();
    expect(at('bring-said').textContent).toContain('1 kept');
  });
  it('refused: says nothing was brought in, and keeps the file on the page', async () => {
    const o = { ...ops(), bringIn: async () => ({ ok: false, reason: 'Landlord tier: maximum 10 active doors' }) };
    await mount({ instanceId: 'mine', ops: o });
    await give(file());
    await act(async () => {
      at('bring-go').click();
    });
    await wait();
    expect(box.querySelector('[role="alert"]').textContent).toMatch(/Nothing was brought in.*10 active doors/);
    expect(at('bring-found')).toBeTruthy();
  });
});
