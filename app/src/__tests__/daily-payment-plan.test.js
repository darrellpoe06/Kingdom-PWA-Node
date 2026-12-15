// daily-payment-plan.test.js — every day listed, balances equal the engine's
// own timeline, week/month totals add up, moves never touch a mortgage.
// All data synthetic.
import { describe, it, expect } from 'vitest';
import { dailyPaymentPlan } from '../lib/daily-payment-plan.js';
import { buildSafeToSpend } from '../lib/safe-to-spend.js';
import { balanceCheckpointRow } from '../lib/financial-engineering.js';

const at = (y, m, d) => new Date(y, m - 1, d, 12);
const NOV11 = at(2026, 11, 11);

function household(balance = 3183.1) {
  return {
    entities: [
      { id: 'e-personal', name: 'Personal', type: 'personal' },
      { id: 'e-props', name: 'Test Properties LLC', type: 'business' },
    ],
    accounts: [
      { id: 'a-1', name: 'Checking A', fragment: '0001', type: 'checking', entityId: 'e-personal', balance: 0, isPrimary: true },
      { id: 'a-2', name: 'Checking B', fragment: '0002', type: 'checking', entityId: 'e-props', balance: 0 },
    ],
    transactions: [
      { id: 'cp1', ...balanceCheckpointRow('a-1', balance, '2026-11-11', { basis: 'available', source: 'synthetic' }) },
      { id: 'cp2', ...balanceCheckpointRow('a-2', 4000, '2026-11-10', { basis: 'available', source: 'synthetic' }) },
      { id: 'sched', date: '2026-11-20', accountId: 'a-2', amount: -300, description: 'Water (scheduled)', category: 'utilities' },
    ],
    recurringObligations: [
      {
        id: 'ob-1',
        name: 'Family support',
        group: 'family',
        type: 'regular',
        amount: 750,
        frequency: 'biweekly',
        nextDue: '2026-11-18',
        entityId: 'e-personal',
        enabled: true,
      },
      {
        id: 'ob-2',
        name: 'Insurance',
        group: 'rental',
        type: 'regular',
        amount: 210,
        frequency: 'monthly',
        nextDue: '2026-11-25',
        entityId: 'e-props',
        accountId: 'a-2',
        enabled: true,
      },
    ],
    inflows: { salaries: [], rentals: [] },
    moneyPlan: { settings: { reserveByEntity: { personal: 10000 }, rentDueDay: 1, includeInferredBills: false } },
  };
}

describe('daily payment plan', () => {
  it('lists every day including empty ones and matches the engine timeline to the cent', () => {
    const p = dailyPaymentPlan(household(), { currentDate: NOV11, days: 45 });
    expect(p.rows).toHaveLength(46);
    expect(p.rows.some((r) => r.items.length === 0)).toBe(true);
    const eng = buildSafeToSpend(household(), {
      currentDate: NOV11,
      period: 'custom',
      customEnd: '2026-12-26',
      scope: 'consolidated',
      settings: household().moneyPlan.settings,
    });
    const sum = (i) => Math.round(eng.byEntity.reduce((s, e) => s + e.timeline[i].cash, 0) * 100) / 100;
    for (const i of [0, 10, 20, 45]) expect(p.rows[i].balance).toBe(sum(i));
    expect(p.selfCheckOk).toBe(true);
  });

  it('places the unattached bill on the primary account and the named one on its own account', () => {
    const p = dailyPaymentPlan(household(), { currentDate: NOV11, days: 20 });
    const d18 = p.rows.find((r) => r.date === '2026-11-18');
    expect(d18.items.find((i) => i.label === 'Family support').accountId).toBe('a-1');
    const d20 = p.rows.find((r) => r.date === '2026-11-20');
    expect(d20.items[0].accountId).toBe('a-2');
  });

  it('weekly and monthly totals add up to the window totals', () => {
    const p = dailyPaymentPlan(household(), { currentDate: NOV11, days: 60 });
    const w = p.weeks.reduce((s, b) => s + b.out, 0);
    const m = p.months.reduce((s, b) => s + b.out, 0);
    expect(Math.round(w * 100)).toBe(Math.round(p.totals.out * 100));
    expect(Math.round(m * 100)).toBe(Math.round(p.totals.out * 100));
  });

  it('proposes moves only for non-mortgage payments, never claims a creditor agreed, and keeps the original date', () => {
    const d = household(900);
    d.recurringObligations.push({
      id: 'ob-m',
      name: 'Mortgage',
      group: 'mortgage',
      type: 'regular',
      amount: 600,
      frequency: 'monthly',
      nextDue: '2026-11-15',
      entityId: 'e-personal',
      enabled: true,
    });
    const p = dailyPaymentPlan(d, { currentDate: NOV11, days: 30 });
    expect(p.moves.length).toBeGreaterThan(0);
    for (const mv of p.moves) {
      expect(mv.note).toMatch(/No creditor has agreed/);
      for (const pay of mv.payments) {
        expect(pay.kind).not.toBe('mortgage');
        expect(pay.originalDate).toBeTruthy();
      }
    }
  });

  it('is unavailable with no data rather than inventing a plan', () => {
    const p = dailyPaymentPlan({}, { currentDate: NOV11 });
    expect(p.status).toBe('unavailable');
    expect(p.rows).toEqual([]);
  });
});
