import { describe, it, expect, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import MoneyHouseholdBudget from '../components/money/MoneyHouseholdBudget.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = null;
  host = null;
});

const data = () => ({
  entities: [{ id: 'e1', name: 'Home', type: 'personal' }],
  accounts: [{ id: 'a1', entityId: 'e1', name: 'Home Checking', type: 'checking' }],
  transactions: [
    {
      id: 'r1',
      date: '2027-01-03',
      accountId: 'a1',
      amount: 2000,
      description: 'EMPLOYER PAYROLL',
      category: 'salary',
      source: 'workbook',
      sourceRef: { sheet: 'Actual', row: 7 },
    },
    { id: 'r2', date: '2027-01-05', accountId: 'a1', amount: -300, description: 'GROCERY MART', category: 'groceries' },
    { id: 'r3', date: '2027-01-06', accountId: 'a1', amount: -40, description: 'ZZQ VENDOR', category: 'other' },
  ],
  meta: { bufferTarget: 10000 },
});

function mount(initial) {
  const state = { data: initial };
  const setData = (fn) => {
    state.data = typeof fn === 'function' ? fn(state.data) : fn;
    render();
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  function render() {
    act(() =>
      root.render(
        createElement(MoneyHouseholdBudget, {
          money: {
            data: state.data,
            setData,
            currentDate: new Date(2027, 0, 20),
            derivedDebts: [{ id: 'd', balance: 1500, minPayment: 60, asOf: '2027-01-15' }],
            cloud: true,
          },
        })
      )
    );
  }
  render();
  return state;
}
const q = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('the household budget on Money', () => {
  it('shows the six answers for the selected month', () => {
    mount(data());
    expect(host.textContent).toMatch(/January 2027/);
    expect(q('amt-in').textContent).toMatch(/2,000/);
    expect(q('amt-nec').textContent).toMatch(/300/);
    expect(q('hb-debt').textContent).toMatch(/1,500/);
    expect(host.textContent).toMatch(/as of 2027-01-15/);
  });
  it('says INCOMPLETE while a row is unclassified and lists it for approval', () => {
    mount(data());
    expect(q('hb-incomplete').textContent).toMatch(/INCOMPLETE/);
    expect(q('hb-unclassified').textContent).toMatch(/ZZQ VENDOR/);
  });
  it('opens an amount to its records and where each came from', () => {
    mount(data());
    expect(q('rows-in')).toBeNull();
    act(() => q('amt-in').click());
    expect(q('rows-in').textContent).toMatch(/EMPLOYER PAYROLL/);
    expect(q('rows-in').textContent).toMatch(/workbook, Actual row 7/);
  });
  it('saves a plan into the household record and shows planned against actual', () => {
    const s = mount(data());
    act(() => q('hb-edit-plan').click());
    const inp = host.querySelector('input[aria-label="Planned Came in"]');
    act(() => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(inp, '2500');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => q('hb-save-plan').click());
    expect(s.data.moneyPlan.budget.plans['2027-01'].income).toBe(2500);
    expect(q('hb-plan-income').textContent).toMatch(/2,500/);
    expect(q('hb-plan-giving').textContent).toMatch(/not set|—/);
  });
  it('moves to the previous month and reads that month only', () => {
    mount(data());
    act(() => q('hb-prev').click());
    expect(host.textContent).toMatch(/December 2026/);
    expect(q('amt-in').textContent).toMatch(/\$?0/);
  });
  it('every header cell carries a scope', () => {
    mount(data());
    expect([...host.querySelectorAll('th')].every((t) => t.getAttribute('scope'))).toBe(true);
  });
});
