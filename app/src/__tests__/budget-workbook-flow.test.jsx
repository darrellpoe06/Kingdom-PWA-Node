import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import MoneyBudgetWorkbookCard from '../components/money/MoneyBudgetWorkbookCard.jsx';
import { saveBudgetProposal, loadBudgetProposal, readBudgetFile, PROPOSAL_SLOT } from '../lib/budget-proposal-handoff.js';
import { parseBudgetSheets } from '../lib/budget-workbook.js';
import { budgetSettings } from '../lib/household-budget.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const line = (label, monthly) => [label, monthly, ...M.map(() => monthly), monthly * 12, ''];
// Invented figures; layout mirrors a household planning workbook.
const sheets = {
  'Monthly budget': [
    ['2031 monthly budget'],
    ['Item', 'Monthly amount', ...M, 'Year', 'Basis'],
    ['MONEY IN'],
    line('Main payroll', 3000),
    line('Side rent', 1000),
    ['HOME AND FAMILY'],
    line('Home mortgage', 1200),
    line('Giving', 300),
    line('Mystery item', 55),
    ['LOANS'],
    line('Car loan', 250),
  ],
  'Debt snowball': [
    ['Debt snowball'],
    ['n'],
    ['Balance', 'Opening balance', 'Interest rate', 'Regular monthly payment', 'Third', ...M],
    ['Card A', 500, 0.2, 50, 0, ...M.map((_, i) => 500 - 40 * (i + 1))],
    ['Total', 500, null, 50, 0],
  ],
};
const store = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
let root;
let host;
beforeEach(() => {
  const s = store();
  vi.stubGlobal('localStorage', s);
});
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.unstubAllGlobals();
});
const q = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('from the Upload card to the household plan', () => {
  it('reads a budget file, and leaves other workbooks alone', async () => {
    const fakeX = () => ({
      read: () => ({ SheetNames: Object.keys(sheets), Sheets: sheets }),
      utils: { sheet_to_json: (rows) => rows },
    });
    const parsed = await readBudgetFile(new File([new Uint8Array([1])], 'b.xlsx'), async () => fakeX());
    expect(parsed.year).toBe(2031);
    const other = await readBudgetFile(new File([new Uint8Array([1])], 'o.xlsx'), async () => ({
      read: () => ({ SheetNames: ['Accounts'], Sheets: { Accounts: [['Name', 'Balance']] } }),
      utils: { sheet_to_json: (rows) => rows },
    }));
    expect(other).toBeNull();
  });

  it('keeps the proposal on the device only, and changes no saved record', () => {
    expect(saveBudgetProposal(parseBudgetSheets(sheets), { name: 'b.xlsx' })).toBe(true);
    expect(loadBudgetProposal().name).toBe('b.xlsx');
    expect(localStorage.getItem(PROPOSAL_SLOT)).toContain('Home mortgage');
  });

  it('shows the card, leaves an unclear line out, then one approval saves all months and the debt list', () => {
    saveBudgetProposal(parseBudgetSheets(sheets), { name: 'b.xlsx' });
    let data = { moneyPlan: { budget: { plans: { '2031-02': { income: 9, necessities: null, discretionary: null, savings: null, giving: null } } } } };
    let calls = 0;
    const setData = (fn) => {
      calls += 1;
      data = fn(data);
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(createElement(MoneyBudgetWorkbookCard, { data, setData })));
    expect(q('hb-workbook')).toBeTruthy();
    expect(q('hb-workbook-left').textContent).toContain('Mystery item');
    expect(q('hb-workbook-apart').textContent).toContain('Poe Properties');
    expect(q('hb-workbook-debts').textContent).toContain('estimates');
    expect(calls).toBe(0);
    act(() => q('hb-workbook-approve').click());
    expect(calls).toBe(1);
    const s = budgetSettings(data);
    expect(Object.keys(s.plans)).toHaveLength(12);
    expect(s.plans['2031-02'].income).toBe(9);
    expect(s.plans['2031-01'].income).toBe(3000);
    expect(s.plans['2031-01'].necessities).toBe(1450);
    expect(s.plans['2031-01'].savings).toBeNull();
    expect(data.moneyPlan.budget.debtList.items).toHaveLength(1);
    expect(q('hb-workbook')).toBeNull();
    expect(loadBudgetProposal()).toBeNull();
  });
});

describe('a line left out never hides', () => {
  it('every month says the plan is short until the lines are placed', async () => {
    const { householdMonth, withPlanGaps } = await import('../lib/household-budget.js');
    const base = {
      entities: [{ id: 'e', name: 'Home', type: 'personal' }],
      accounts: [{ id: 'a', entityId: 'e', name: 'Checking', type: 'checking' }],
      transactions: [],
    };
    const gap = withPlanGaps({}, { items: [{ label: 'Mystery item', monthly: 55 }] });
    const m = householdMonth({ ...base, moneyPlan: gap }, { month: '2031-03', debts: [], currentDate: new Date(2031, 2, 15) });
    expect(m.coverage.complete).toBe(false);
    expect(m.coverage.reasons.join(' ')).toContain('Mystery item');
    expect(m.coverage.reasons.join(' ')).toContain('55.00 a month');
    const placed = withPlanGaps(gap, { items: [] });
    const n = householdMonth({ ...base, moneyPlan: placed }, { month: '2031-03', debts: [], currentDate: new Date(2031, 2, 15) });
    expect(n.coverage.reasons.join(' ')).not.toContain('Mystery item');
  });
  it('approving with a line unplaced records it', () => {
    saveBudgetProposal(parseBudgetSheets(sheets), { name: 'b.xlsx' });
    let data = {};
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() =>
      root.render(
        createElement(MoneyBudgetWorkbookCard, {
          data,
          setData: (fn) => {
            data = fn(data);
          },
        })
      )
    );
    act(() => q('hb-workbook-approve').click());
    expect(data.moneyPlan.budget.planGaps.items).toEqual([{ label: 'Mystery item', monthly: 55 }]);
  });
});
