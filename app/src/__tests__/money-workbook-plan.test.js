// money-workbook-plan.test.js — pay dates, bills and debts from the workbook (synthetic data only).
import { describe, it, expect } from 'vitest';
import { planFuture, applyFuture, undoFuture, addedFromData, obligationId } from '../lib/money-workbook-plan.js';
import { buildSafeToSpend } from '../lib/safe-to-spend.js';
import { deriveDebts } from '../lib/financial-engineering.js';

const TODAY = '2026-12-16';
const proj = (o) => ({
  horizon: 'recurring',
  outflow: 0,
  inflow: 0,
  status: 'Tentative recurrence',
  fundingEntity: 'Personal',
  sourceRef: { sheet: 'Recurring Jan-Mar', row: 3 },
  ...o,
});
const pkg = {
  projected: [
    proj({ category: 'Payroll', description: 'Alpha payroll', inflow: 1000, proposedDate: '2026-12-18', horizon: 'december' }),
    proj({ category: 'Payroll', description: 'Alpha payroll', inflow: 1000, proposedDate: '2027-01-02' }),
    proj({ category: 'Payroll', description: 'Alpha payroll', inflow: 1000, proposedDate: '2027-01-18' }),
    proj({ category: 'Payroll', description: 'Alpha payroll', inflow: 1000, proposedDate: '2027-02-02' }),
    proj({ category: 'Utilities', description: 'Water co', outflow: 50, proposedDate: '2027-01-05' }),
    proj({ category: 'Utilities', description: 'Phone co', outflow: 40, proposedDate: '2027-01-06' }),
    proj({ category: 'Utilities', description: 'Phone co', outflow: 90, proposedDate: '2027-02-06' }),
    proj({ category: 'Subscription', description: 'Stream plus', outflow: 12, proposedDate: '2027-01-09' }),
    proj({ category: 'Mortgage', description: 'Bank 1111', outflow: 700, proposedDate: '2027-01-01' }),
    proj({ category: 'Unclassified', description: 'Card carryover', outflow: 120, proposedDate: '2027-01-02', status: 'Specific carryover' }),
  ],
  debts: [
    {
      stageId: 'D1',
      creditor: 'Bank 1111',
      entity: 'Personal',
      balance: 50000,
      minimumPayment: 700,
      apr: 0.05,
      dueText: 'Jan 1',
      status: 'Reported; refresh balance',
    },
    {
      stageId: 'D2',
      creditor: 'Card Nine 9999',
      entity: 'Personal',
      balance: 900,
      minimumPayment: 25,
      apr: 0.2,
      dueText: 'Dec 20',
      status: 'Reported; refresh balance',
    },
    {
      stageId: 'D3',
      creditor: 'Mystery Loan',
      entity: 'Personal',
      balance: null,
      minimumPayment: 50,
      apr: null,
      dueText: '',
      status: 'Reported; refresh balance',
    },
    { stageId: 'D4', creditor: 'Already Card 4444', entity: 'Personal', balance: 100, minimumPayment: 10, apr: 0.1, dueText: '', status: 'Reported' },
  ],
  review: [{ id: 'rv1', severity: 'blocking', title: 'Bank 1111 balance conflict', detail: 'two figures' }],
};
const mkData = () => ({
  entities: [{ id: 'e1', name: 'Personal', type: 'personal' }],
  accounts: [{ id: 'a9', name: 'Already Card', fragment: '4444', type: 'credit', balance: 0 }],
  transactions: [],
  recurringObligations: [{ id: 'ro-x', name: 'Stream plus', amount: 12, frequency: 'monthly', nextDue: '2027-01-09', enabled: true }],
  inflows: { salaries: [{ id: 'sal1', who: 'Pat', source: 'Alpha job', expected: 2100, actual: 2100, entityId: 'e1' }], rentals: [] },
  moneyPlan: { settings: {} },
});
const writers = (data) => ({
  setData: (f) => Object.assign(data, f(data)),
  addAccounts: (items) =>
    items.map((it, i) => {
      const a = { ...it, id: `acct-${data.accounts.length + 1}` };
      data.accounts.push(a);
      return a;
    }),
  deleteAccount: (id) => {
    data.accounts = data.accounts.filter((a) => a.id !== id);
  },
});

describe('planFuture', () => {
  it('adds pay dates only (the saved amount stays), bills, and debts; holds every conflict with its reason', () => {
    const f = planFuture(pkg, mkData(), { answers: {} }, { today: TODAY });
    expect(f.schedules).toHaveLength(1);
    expect(f.schedules[0]).toMatchObject({ salaryId: 'sal1', frequency: 'semimonthly', nextDate: '2026-12-18' });
    expect(f.schedules[0].note).toMatch(/saved amount is kept/);
    expect(f.bills.map((b) => b.record.name)).toEqual(['Water co']);
    expect(f.bills[0].record).toMatchObject({ provisional: true, source: 'workbook', amount: 50, frequency: 'monthly', nextDue: '2027-01-05' });
    expect(f.debts.map((d) => d.record.name)).toEqual(['Card Nine 9999']);
    expect(f.debts[0].record).toMatchObject({ treatAsDebt: true, balanceUnverified: true, balance: 900, minPayment: 25, rate: 20, fragment: '9999' });
    const reasons = Object.fromEntries(f.held.map((h) => [h.what, h.reason]));
    expect(reasons['Bill: Phone co']).toMatch(/two amounts/);
    expect(reasons['Bill: Stream plus']).toMatch(/already saved/);
    expect(reasons['Bill: Card carryover']).toMatch(/one-time/);
    expect(reasons['Debt: Bank 1111']).toMatch(/blocking review item/);
    expect(reasons['Debt: Mystery Loan']).toMatch(/no balance/);
    expect(reasons['Debt: Already Card 4444']).toMatch(/already saved/);
    expect(Object.keys(reasons).some((k) => /Mortgage|Bank 1111/.test(k) && k.startsWith('Bill'))).toBe(false); // mortgage bills ride on the debt
  });
  it('an answered "as written" review item releases the debt; a saved pay schedule is never replaced', () => {
    const d = mkData();
    d.moneyPlan.settings.incomeSchedule = { sal1: { frequency: 'biweekly', nextDate: '2026-12-20' } };
    const f = planFuture(pkg, d, { answers: { rv1: { choice: 'as-written' } } }, { today: TODAY });
    expect(f.debts.map((x) => x.record.name)).toEqual(['Bank 1111', 'Card Nine 9999']);
    expect(f.debts[0].record.type).toBe('loan');
    expect(f.debts[0].dueDay).toBe(1);
    expect(f.schedules).toHaveLength(0);
    expect(f.held.some((h) => /pay schedule is already saved/.test(h.reason))).toBe(true);
  });
});

describe('applyFuture', () => {
  it('saves, is idempotent, drives Safe to Spend, and undoes by batch', async () => {
    const data = mkData();
    const f = planFuture(pkg, data, { answers: {} }, { today: TODAY });
    const out = await applyFuture(f, writers(data), { batch: 'b1' });
    expect(out.ok).toBe(true);
    expect(data.recurringObligations.some((o) => o.id === obligationId('Water co', 'Personal'))).toBe(true);
    expect(data.moneyPlan.settings.incomeSchedule.sal1).toMatchObject({ frequency: 'semimonthly', nextDate: '2026-12-18' });
    const debt = deriveDebts(data, new Date(2026, 11, 16)).find((x) => /Card Nine/.test(x.name));
    expect(debt).toMatchObject({ balance: 900, unverified: true });
    const sts = buildSafeToSpend(data, {
      currentDate: new Date(2026, 11, 16, 12),
      period: 'next-paycheck',
      scope: 'personal',
      settings: data.moneyPlan.settings,
    });
    expect(JSON.stringify(sts)).toContain('2026-12-18'); // the pay date is now known, not "left out"
    // repeat: nothing more is proposed
    const again = planFuture(pkg, data, { answers: {} }, { today: TODAY });
    expect(again.bills).toHaveLength(0);
    expect(again.debts).toHaveLength(0);
    expect(again.schedules).toHaveLength(0);
    // undo from the saved data alone
    await undoFuture(addedFromData(data, 'b1'), writers(data));
    expect(data.recurringObligations.map((o) => o.id)).toEqual(['ro-x']);
    expect(data.accounts.map((a) => a.id)).toEqual(['a9']);
    expect(data.moneyPlan.settings.incomeSchedule.sal1).toBeUndefined();
  });
  it('removes what it added if the save fails midway', async () => {
    const data = mkData();
    const f = planFuture(pkg, data, { answers: {} }, { today: TODAY });
    const w = writers(data);
    const real = w.setData;
    let n = 0;
    w.setData = (fn) =>
      n++ === 0
        ? (() => {
            throw new Error('boom');
          })()
        : real(fn);
    const out = await applyFuture(f, w, { batch: 'b2' });
    expect(out.ok).toBe(false);
    expect(data.accounts.map((a) => a.id)).toEqual(['a9']);
    expect(data.recurringObligations.map((o) => o.id)).toEqual(['ro-x']);
  });
});

describe('small test batch', () => {
  it('limits each kind to one and holds the rest with the reason', () => {
    const d = mkData();
    d.moneyPlan.settings = {};
    const big = { ...pkg, projected: pkg.projected.concat([{ horizon: 'recurring', category: 'Utilities', description: 'Gas co', outflow: 30, inflow: 0, proposedDate: '2027-01-07', status: 'Tentative recurrence', fundingEntity: 'Personal', sourceRef: {} }]) };
    const f = planFuture(big, d, { answers: { rv1: { choice: 'as-written' } } }, { today: TODAY, limit: 1 });
    expect(f.bills).toHaveLength(1);
    expect(f.debts).toHaveLength(1);
    expect(f.held.filter((h) => h.reason === 'not in this small test batch').length).toBeGreaterThanOrEqual(2);
  });
});

describe('rentals from the rent ledger', () => {
  const rentPkg = {
    ...pkg,
    entities: undefined,
    rent: [
      { stageId: 'R1', property: '10 Elm St', tenant: 'Unknown', rentCharge: 1000, tenantRentReceived: 1000, section8Allocated: 0, notes: 'paid Dec 2' },
      { stageId: 'R2', property: '20 Oak Ave', tenant: 'Pat Q', rentCharge: 900, section8Allocated: 300, notes: 'split provisional' },
      { stageId: 'R3', property: '30 Pine Ln Apt 2', tenant: 'Vacant', rentCharge: 0 },
      { stageId: 'R4', property: '40 Ash Dr', tenant: 'Unknown', rentCharge: 800 },
    ],
  };
  const mk = () => {
    const d = mkData();
    d.entities.push({ id: 'e2', name: 'Poe Properties', type: 'business' });
    d.inflows.rentals = [{ id: 'saved1', name: '40 Ash Dr', address: '40 Ash Drive', rent: 750, status: 'paying' }];
    return d;
  };
  it('adds only properties the app lacks, holds a different saved rent, skips vacant, keeps charge only', () => {
    const f = planFuture(rentPkg, mk(), { answers: {} }, { today: TODAY });
    expect(f.rentals.map((x) => x.record.name)).toEqual(['10 Elm St', '20 Oak Ave']);
    expect(f.rentals[0].record).toMatchObject({ rent: 1000, entityId: 'e2', provisional: true, source: 'workbook', tenantName: '' });
    expect(f.rentals[1].record).toMatchObject({ tenantName: 'Pat Q' });
    expect(f.rentals[1].record.notes).toMatch(/Section 8 allocated \$300/);
    const reasons = Object.fromEntries(f.held.map((h) => [h.what, h.reason]));
    expect(reasons['Rent: 40 Ash Dr']).toMatch(/saved rent is \$750.*saved figure is kept/);
    expect(reasons['Rent: 30 Pine Ln Apt 2']).toMatch(/vacant/);
  });
  it('saves, repeats add nothing, never edits a saved rental, and undoes by batch', async () => {
    const data = mk();
    const f = planFuture(rentPkg, data, { answers: {} }, { today: TODAY });
    expect((await applyFuture(f, writers(data), { batch: 'rb' })).ok).toBe(true);
    expect(data.inflows.rentals.map((r) => r.name)).toEqual(['40 Ash Dr', '10 Elm St', '20 Oak Ave']);
    expect(data.inflows.rentals[0]).toMatchObject({ id: 'saved1', rent: 750 });
    expect(planFuture(rentPkg, data, { answers: {} }, { today: TODAY }).rentals).toHaveLength(0);
    await undoFuture(addedFromData(data, 'rb'), writers(data));
    expect(data.inflows.rentals.map((r) => r.id)).toEqual(['saved1']);
  });
});
