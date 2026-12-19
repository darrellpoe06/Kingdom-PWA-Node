// money-plan-accuracy.test.js — a verified balance, confirmed bills and income: the arithmetic by hand
// against the engine and the daily plan; and the figure is withheld when a required payment is missing.
// Synthetic data only.
import { describe, it, expect } from 'vitest';
import { buildSafeToSpend } from '../lib/safe-to-spend.js';
import { dailyPaymentPlan } from '../lib/daily-payment-plan.js';
import { balanceCheckpointRow } from '../lib/financial-engineering.js';

const at = (y, m, d) => new Date(y, m - 1, d, 12);
const base = () => ({
  entities: [{ id: 'e1', name: 'Personal', type: 'personal' }],
  accounts: [{ id: 'a1', name: 'Checking', type: 'checking', entityId: 'e1', balance: 0 }],
  transactions: [
    { id: 'cp', ...balanceCheckpointRow('a1', 3000, '2026-12-18', { basis: 'available' }) },
    { id: 'old', accountId: 'a1', date: '2026-12-10', amount: -999, description: 'Before the checkpoint' }, // already inside the balance
  ],
  recurringObligations: [
    { id: 'o1', name: 'Water', amount: 100, frequency: 'monthly', nextDue: '2026-12-22', entityId: 'e1', category: 'utilities', enabled: true },
    { id: 'o2', name: 'Internet', amount: 70, frequency: 'monthly', nextDue: '2026-12-26', entityId: 'e1', category: 'utilities', enabled: true },
  ],
  inflows: { salaries: [{ id: 's1', who: 'Pat', source: 'Alpha job', expected: 2000, actual: 2000, entityId: 'e1' }], rentals: [] },
  moneyPlan: { settings: { incomeSchedule: { s1: { frequency: 'semimonthly', nextDate: '2026-12-24' } }, minCushion: 1000 } },
});
const run = (data) =>
  buildSafeToSpend(data, { currentDate: at(2026, 12, 19), period: 'custom', customEnd: '2026-12-31', scope: 'personal', settings: data.moneyPlan.settings });

describe('the arithmetic', () => {
  it('starts from the checkpoint (not the older row), adds the dated pay, subtracts the dated bills', () => {
    const r = run(base());
    // 3000 start; -100 Dec 22; +1000 Dec 24 (a semimonthly pay of half of 2000); -70 Dec 26.
    const plan = dailyPaymentPlan(base(), { currentDate: at(2026, 12, 19), days: 12 });
    const byDay = Object.fromEntries(plan.rows.map((x) => [x.date, x]));
    expect(JSON.stringify(plan.rows[0])).toContain('3000');
    expect(r.reconciliationRequired).toBe(false);
    expect(r.obligationsIncomplete).toBe(false);
    const hand = 3000 - 100 + 1000 - 70;
    expect(hand).toBe(3830);
    expect(JSON.stringify(byDay['2026-12-31'] || plan.rows[plan.rows.length - 1])).toMatch(/3830|3,830/);
  });
});

describe('withholding', () => {
  it('shows $0 and says why when an owed debt has no minimum on file', () => {
    const d = base();
    d.accounts.push({ id: 'a2', name: 'Store Card', type: 'credit', treatAsDebt: true, balance: 500, minPayment: 0, entityId: 'e1' });
    const r = run(d);
    expect(r.obligationsIncomplete).toBe(true);
    expect(r.missingMinimums.join(' ')).toContain('Store Card');
    expect(r.safeToSpendNow).toBe(0);
    expect(r.unreconciledSafe).toBeGreaterThan(0); // the projection stays visible, labelled not usable
    expect(r.explanation.join(' ')).toMatch(/REQUIRED PAYMENTS MISSING/);
    expect(r.status).not.toBe('verified');
    d.accounts[1].minPayment = 25;
    const ok = run(d);
    expect(ok.obligationsIncomplete).toBe(false);
  });
});
