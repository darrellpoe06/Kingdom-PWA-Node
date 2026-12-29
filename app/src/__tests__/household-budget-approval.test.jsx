import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

vi.mock('../lib/money-staging-store.js', () => ({
  idbStagingStore: () => ({
    load: async () => ({
      projected: [
        { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Payroll', inflow: 3000, outflow: 0 },
        { fundingEntity: 'Personal', budgetMonth: '2027-02', category: 'Payroll', inflow: 3100, outflow: 0 },
        { fundingEntity: 'TLC', budgetMonth: '2027-01', category: 'Payroll', inflow: 5000, outflow: 0 },
      ],
    }),
  }),
}));
import MoneyHouseholdBudget from '../components/money/MoneyHouseholdBudget.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
});
const q = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('one approval saves the workbook plan', () => {
  it('shows the proposal, saves every month in one action, keeps an existing month, then hides the card', async () => {
    const state = {
      data: {
        entities: [{ id: 'e', name: 'Home', type: 'personal' }],
        accounts: [{ id: 'a', entityId: 'e', name: 'Checking', type: 'checking' }],
        transactions: [],
        moneyPlan: { budget: { plans: { '2027-02': { income: 9, necessities: null, discretionary: null, savings: null, giving: null } } } },
      },
    };
    let calls = 0;
    const setData = (fn) => {
      calls += 1;
      state.data = fn(state.data);
      render();
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const render = () =>
      act(() =>
        root.render(
          createElement(MoneyHouseholdBudget, { money: { data: state.data, setData, currentDate: new Date(2027, 0, 20), derivedDebts: [], cloud: true } })
        )
      );
    render();
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(q('hb-proposal').textContent).toMatch(/2027-01/);
    expect(q('hb-proposal').textContent).not.toMatch(/2027-02/); // already has the household's own plan
    act(() => q('hb-approve-plan').click());
    expect(calls).toBe(1);
    expect(state.data.moneyPlan.budget.plans['2027-01'].income).toBe(3000); // TLC's 5000 never used
    expect(state.data.moneyPlan.budget.plans['2027-02'].income).toBe(9); // untouched
    expect(q('hb-proposal')).toBeNull();
  });
});
