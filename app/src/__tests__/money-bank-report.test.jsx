import { describe, it, expect, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import MoneyBankReport, { labelFor } from '../components/money/MoneyBankReport.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Invented accounts and rows; round amounts.
const accounts = [
  { id: 'a1', name: 'Chase Test Checking' },
  { id: 'a2', name: 'Other Bank Savings' },
  { id: 'a3', name: 'Card With No Rows' },
];
const transactions = [
  { id: '1', accountId: 'a1', date: '2031-12-02', description: 'EMPLOYER PAYROLL', amount: 1000 },
  { id: '2', accountId: 'a1', date: '2031-12-03', description: 'GROCERY STORE 1', amount: -250.5 },
  { id: '3', accountId: 'a1', date: '2031-12-05', description: 'ONLINE TRANSFER TO SAV 1234', amount: -300 },
  { id: '4', accountId: 'a1', date: '2031-12-05', description: 'ONLINE TRANSFER FROM CHK 9999', amount: 75 },
  { id: '5', accountId: 'a1', date: '2031-12-28', description: 'ZELLE PAYMENT TO A PERSON', amount: -49.5 },
  { id: '6', accountId: 'a1', date: '2031-11-20', description: 'NOVEMBER DEPOSIT', amount: 40 },
  { id: '7', accountId: 'a1', date: '2031-12-28', description: 'Balance checkpoint', amount: 0, category: 'balance-checkpoint' },
  { id: '8', accountId: 'a2', date: '2031-12-10', description: 'INTEREST', amount: 2 },
];
let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
});
const mount = (data) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(createElement(MoneyBankReport, { money: { data } })));
};
const q = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('the saved bank report on Money Overview', () => {
  it('shows account, dates, in, out, difference, and keeps transfers apart', () => {
    mount({ accounts, transactions });
    expect(q('bank-report-totals').textContent).toContain('Chase Test Checking');
    expect(q('bank-report-dates').textContent).toBe('2031-12-02 to 2031-12-28');
    expect(q('bank-report-in').textContent).toBe('$1,000.00');
    expect(q('bank-report-out').textContent).toBe('$300.00');
    expect(q('bank-report-diff').textContent).toBe('+$700.00');
    expect(q('bank-report-transfers').textContent).toContain('2 rows');
    expect(q('bank-report-transfers').textContent).toContain('$75.00 in and $300.00 out');
  });
  it('is labelled partial, and accounts with no records do not block it', () => {
    mount({ accounts, transactions });
    expect(q('bank-report-label').textContent).toBe('Chase only — partial household coverage');
    expect(labelFor({ name: 'Other Bank Savings' })).toBe('Other Bank Savings only — partial household coverage');
    expect(q('bank-report')).toBeTruthy();
  });
  it('lists the original transactions as the bank wrote them, and the checkpoint row is not one', () => {
    mount({ accounts, transactions });
    const list = host.querySelectorAll('[data-testid="bank-report-row"]');
    expect(list.length).toBe(5);
    expect(q('bank-report-list').textContent).toContain('ZELLE PAYMENT TO A PERSON');
    expect(q('bank-report-list').textContent).not.toContain('Balance checkpoint');
  });
  it('needs no category, budget or entity, and reads the same for anyone who opens it', () => {
    mount({ accounts, transactions });
    const first = q('bank-report').textContent;
    act(() => root.unmount());
    host.remove();
    mount({ accounts, transactions });
    expect(q('bank-report').textContent).toBe(first);
  });
  it('an empty household says how to get a report instead of showing zeros', () => {
    mount({ accounts, transactions: [] });
    expect(q('bank-report-empty').textContent).toContain('Upload a bank download');
    expect(q('bank-report-totals')).toBeNull();
  });
});
