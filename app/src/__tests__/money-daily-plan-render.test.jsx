// Renders the Day by day view from synthetic data only.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import MoneyDailyPlan from '../components/money/MoneyDailyPlan.jsx';
import { balanceCheckpointRow } from '../lib/financial-engineering.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const data = {
  entities: [{ id: 'e-p', name: 'Personal', type: 'personal' }],
  accounts: [{ id: 'a-1', name: 'Checking A', type: 'checking', entityId: 'e-p', balance: 0, isPrimary: true }],
  transactions: [{ id: 'cp', ...balanceCheckpointRow('a-1', 900, '2026-11-11', { basis: 'available', source: 'synthetic' }) }],
  recurringObligations: [
    { id: 'o1', name: 'Test bill', group: 'family', type: 'regular', amount: 400, frequency: 'monthly', nextDue: '2026-11-15', entityId: 'e-p', enabled: true },
  ],
  inflows: { salaries: [], rentals: [] },
  moneyPlan: { settings: { reserveByEntity: { personal: 10000 }, includeInferredBills: false } },
};
let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = null;
  host = null;
});
function mount(money) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(createElement(MoneyDailyPlan, { money })));
}
const q = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('MoneyDailyPlan', () => {
  it('lists every day with the payment, its account and tag, and switches to weeks and months', () => {
    mount({ data, currentDate: new Date(2026, 10, 11, 12) });
    expect(host.querySelectorAll('[data-testid="daily-plan-day"]')).toHaveLength(31);
    expect(host.textContent).toContain('Test bill');
    expect(host.textContent).toContain('Checking A');
    act(() => q('daily-plan-mode-weeks').click());
    expect(q('daily-plan-weeks')).toBeTruthy();
    act(() => q('daily-plan-mode-months').click());
    expect(q('daily-plan-months')).toBeTruthy();
  });
  it('says unavailable with no data', () => {
    mount({ data: {}, currentDate: new Date(2026, 10, 11, 12) });
    expect(q('daily-plan-unavailable').textContent).toMatch(/Unavailable/);
  });
});
