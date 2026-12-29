import { describe, it, expect } from 'vitest';
import { payeeKey } from '../lib/categorize.js';
import { householdMonth, planVsActual, unclassifiedGroups, withPlan, budgetSettings, planFor, BUCKETS } from '../lib/household-budget.js';

// All synthetic: invented payees, round amounts, no real account detail.
const entities = [
  { id: 'e-home', name: 'Home', type: 'personal' },
  { id: 'e-biz', name: 'Business', type: 'business' },
];
const accounts = [
  { id: 'chk', entityId: 'e-home', name: 'Home Checking', type: 'checking' },
  { id: 'sav', entityId: 'e-home', name: 'Home Savings', type: 'savings' },
  { id: 'biz', entityId: 'e-biz', name: 'Business Checking', type: 'checking' },
  { id: 'oth', entityId: 'e-home', name: 'Held Account', type: 'checking', notHousehold: true },
];
let n = 0;
const tx = (accountId, date, amount, description, category, extra = {}) => ({ id: `t${++n}`, accountId, date, amount, description, category, ...extra });
const TODAY = new Date('2027-01-20T12:00:00');

function books(rows, moneyPlan) {
  return { accounts, entities, transactions: rows, moneyPlan, categoryRules: {} };
}

describe('the six answers for one month', () => {
  const rows = [
    tx('chk', '2027-01-03', 3000, 'EMPLOYER PAYROLL', 'salary'),
    tx('chk', '2027-01-05', -400, 'GROCERY MART', 'groceries'),
    tx('chk', '2027-01-06', -150, 'POWER CO', 'utilities'),
    tx('chk', '2027-01-07', -60, 'STREAMING SERVICE', 'subscription'),
    tx('chk', '2027-01-08', -200, 'CHURCH GIVING', 'tithes'),
    tx('chk', '2027-01-09', -250, 'CARD ISSUER PAYMENT', 'debt-payment'),
    tx('chk', '2027-01-10', -500, 'ONLINE TRANSFER TO SAVINGS', 'transfer'),
    tx('sav', '2027-01-10', 500, 'ONLINE TRANSFER FROM CHECKING', 'transfer'),
    tx('biz', '2027-01-12', -800, 'ONLINE TRANSFER TO PERSONAL', 'transfer'),
    tx('chk', '2027-01-12', 800, 'ONLINE TRANSFER FROM BUSINESS', 'transfer'),
    tx('biz', '2027-01-04', 9000, 'CLIENT PAYMENT', 'salary'),
    tx('oth', '2027-01-04', 70, 'OTHER PERSONS MONEY', 'salary'),
    tx('chk', '2027-01-14', 55, 'PASS THROUGH', 'held-for-others'),
    tx('chk', '2027-01-15', -35, 'MYSTERY CHARGE 123', 'other'),
    tx('chk', '2027-02-01', -999, 'NEXT MONTH', 'groceries'),
  ];
  const m = householdMonth(books(rows), { month: '2027-01', debts: [], currentDate: TODAY });

  it('counts only household income, and the business contribution once and apart', () => {
    expect(m.income.total).toBe(3000);
    expect(m.contributions.total).toBe(800);
    expect(m.cameIn).toBe(3800);
    expect(m.contributions.rows).toHaveLength(1);
  });
  it('never counts business revenue, excluded accounts or money held for others', () => {
    expect(m.cameIn).not.toBe(3000 + 9000);
    expect(m.setAside.held).toHaveLength(1);
    expect(m.income.rows.some((r) => r.accountId === 'oth' || r.accountId === 'biz')).toBe(false);
  });
  it('splits necessities, discretionary and giving, and keeps them apart', () => {
    expect(m.necessities.total).toBe(800); // groceries 400 + power 150 + debt payment 250
    expect(m.discretionary.total).toBe(60);
    expect(m.giving.total).toBe(200);
  });
  it('counts a debt payment once: it is a part of necessities, never added again', () => {
    expect(m.necessities.debtPayments.total).toBe(250);
    expect(m.necessities.total).toBe(400 + 150 + 250);
  });
  it('treats a move into savings as a savings contribution counted once, not as spending or income', () => {
    expect(m.savings.contributions).toBe(500);
    expect(m.savings.withdrawals).toBe(0);
    expect(m.savings.net).toBe(500);
    expect(m.necessities.total + m.discretionary.total + m.giving.total).toBe(1060);
    expect(m.cameIn).toBe(3800);
  });
  it('shows a savings withdrawal apart and nets it', () => {
    const r = [
      ...rows,
      tx('sav', '2027-01-18', -120, 'ONLINE TRANSFER TO CHECKING', 'transfer'),
      tx('chk', '2027-01-18', 120, 'ONLINE TRANSFER FROM SAVINGS', 'transfer'),
    ];
    const w = householdMonth(books(r), { month: '2027-01', currentDate: TODAY });
    expect(w.savings.contributions).toBe(500);
    expect(w.savings.withdrawals).toBe(120);
    expect(w.savings.net).toBe(380);
    expect(w.cameIn).toBe(3800); // the withdrawal is not income
  });
  it('does not guess an unclear purchase: it is unclassified and keeps the month incomplete', () => {
    expect(m.unclassified.moneyOut).toBe(35);
    expect(m.discretionary.total).toBe(60);
    expect(m.coverage.complete).toBe(false);
    expect(m.coverage.reasons.join(' ')).toMatch(/not classified/);
  });
  it('only reads the selected month', () => {
    expect(m.necessities.total).toBe(800);
  });
  it('gives every counted amount its rows, with the source', () => {
    for (const r of [...m.income.rows, ...m.necessities.rows, ...m.giving.rows, ...m.savings.rows]) {
      expect(r.id).toBeTruthy();
      expect(r.date).toMatch(/^2027-01/);
      expect(r).toHaveProperty('source');
    }
  });
});

describe('a transfer is never income or spending', () => {
  it('an internal household transfer changes nothing', () => {
    const acc2 = [...accounts, { id: 'chk2', entityId: 'e-home', name: 'Second Checking', type: 'checking' }];
    const r = [tx('chk', '2027-01-03', -200, 'ONLINE TRANSFER TO 2', 'transfer'), tx('chk2', '2027-01-03', 200, 'ONLINE TRANSFER FROM 1', 'transfer')];
    const m = householdMonth({ accounts: acc2, entities, transactions: r }, { month: '2027-01', currentDate: TODAY });
    expect(m.cameIn).toBe(0);
    expect(m.necessities.total).toBe(0);
    expect(m.savings.net).toBe(0);
    expect(m.setAside.internal).toBe(2);
  });
  it('a transfer with no matching account is listed, not counted, and flagged', () => {
    const m = householdMonth(books([tx('chk', '2027-01-03', 300, 'ONLINE TRANSFER FROM ELSEWHERE', 'transfer')]), { month: '2027-01', currentDate: TODAY });
    expect(m.cameIn).toBe(0);
    expect(m.setAside.unmatched).toHaveLength(1);
    expect(m.coverage.reasons.join(' ')).toMatch(/no matching account/);
  });
  it('household money sent to the business is shown, not counted as spending', () => {
    const r = [tx('chk', '2027-01-05', -300, 'TO BUSINESS', 'transfer'), tx('biz', '2027-01-05', 300, 'FROM PERSONAL', 'transfer')];
    const m = householdMonth(books(r), { month: '2027-01', currentDate: TODAY });
    expect(m.setAside.toBusiness).toHaveLength(1);
    expect(m.necessities.total + m.discretionary.total).toBe(0);
  });
});

describe('debt is its own picture', () => {
  const debts = [
    { id: 'd1', balance: 1000, minPayment: 50, asOf: '2027-01-15', entityId: 'e-home' },
    { id: 'd2', balance: 2000, minPayment: 75, entityId: 'e-home' },
    { id: 'd3', balance: 90000, minPayment: 700, asOf: '2027-01-15', entityId: 'e-biz' },
  ];
  const m = householdMonth(books([]), { month: '2027-01', debts, currentDate: TODAY });
  it('totals household debt apart from business debt, with an as-of date', () => {
    expect(m.debt.total).toBe(3000);
    expect(m.debt.asOf).toBe('2027-01-15');
    expect(m.debt.other.total).toBe(90000);
  });
  it('says how many balances have no date or are unverified', () => {
    expect(m.debt.unverified).toBe(1);
  });
  it('names the monthly minimums as information, not an extra budget total', () => {
    expect(m.debt.monthlyMinimums).toBe(125);
    expect(m.cameIn + m.necessities.total).toBe(0);
  });
});

describe('plan versus actual', () => {
  it('says "not set" rather than zero when no plan was entered', () => {
    const m = householdMonth(books([tx('chk', '2027-01-03', 100, 'PAY', 'salary')]), { month: '2027-01', currentDate: TODAY });
    expect(m.plan.set).toBe(false);
    for (const row of planVsActual(m)) {
      expect(row.planned).toBeNull();
      expect(row.diff).toBeNull();
    }
  });
  it('saves a month plan and a default, and reads them back', () => {
    let mp = withPlan(null, { month: '2027-01', plan: { income: 4000, necessities: 2000, discretionary: 300, savings: 500, giving: 400 }, who: 'tester' });
    mp = withPlan(mp, { plan: { income: 3500, necessities: 1800, discretionary: 250, savings: 400, giving: 350 } });
    const d = { moneyPlan: mp };
    expect(planFor(budgetSettings(d), '2027-01').income).toBe(4000);
    expect(planFor(budgetSettings(d), '2027-03').source).toBe('default');
    const m = householdMonth(books([tx('chk', '2027-01-03', 3800, 'PAY', 'salary')], mp), { month: '2027-01', currentDate: TODAY });
    const inc = planVsActual(m).find((r) => r.key === 'income');
    expect(inc.planned).toBe(4000);
    expect(inc.actual).toBe(3800);
    expect(inc.diff).toBe(-200);
    expect(planVsActual(m).map((r) => r.key)).toEqual(BUCKETS);
  });
});

describe('what the household has approved', () => {
  it('a remembered category rule moves a payee out of unclassified', () => {
    const rows = [tx('chk', '2027-01-04', -20, 'ZZQ VENDOR 1', 'other'), tx('chk', '2027-01-05', -30, 'ZZQ VENDOR 2', 'other')];
    const g = unclassifiedGroups(householdMonth(books(rows), { month: '2027-01', currentDate: TODAY }));
    expect(g).toHaveLength(1);
    expect(g[0].count).toBe(2);
    expect(g[0].moneyOut).toBe(50);
    const ruled = { ...books(rows), categoryRules: { [payeeKey('ZZQ VENDOR 1')]: 'dining', [payeeKey('ZZQ VENDOR 2')]: 'dining' } };
    const done = householdMonth(ruled, { month: '2027-01', currentDate: TODAY });
    expect(done.discretionary.total).toBe(50);
    expect(done.unclassified.rows).toHaveLength(0);
  });
  it('the household can move a category to another bucket', () => {
    const rows = [tx('chk', '2027-01-04', -90, 'PHONE', 'subscription')];
    const mp = { budget: { categoryBuckets: { subscription: 'necessities' } } };
    const m = householdMonth(books(rows, mp), { month: '2027-01', currentDate: TODAY });
    expect(m.necessities.total).toBe(90);
    expect(m.discretionary.total).toBe(0);
  });
});

describe('coverage is stated, never assumed', () => {
  it('names an account with no records and an outdated or unchecked balance', () => {
    const m = householdMonth(books([tx('chk', '2027-01-03', 100, 'PAY', 'salary')]), { month: '2027-01', currentDate: TODAY });
    expect(m.coverage.missingAccounts).toContain('Home Savings');
    expect(m.coverage.outdatedBalances.length).toBeGreaterThan(0);
    expect(m.coverage.complete).toBe(false);
  });
  it('the reserve goal is a goal, not savings', () => {
    const d = books([]);
    d.meta = { bufferTarget: 10000 };
    const m = householdMonth(d, { month: '2027-01', currentDate: TODAY });
    expect(m.reserve.goal).toBe(10000);
    expect(m.reserve.savingsBalance).toBe(0);
    expect(m.savings.net).toBe(0);
  });
});
