// money-import-apply-render.test.jsx — approve a batch, it saves, reload retrieves it, a repeat adds nothing.
// Synthetic data only; the storage is a fake of window.storage holding the saved copy.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import MoneyImportApply, { readSavedIds } from '../components/money/MoneyImportApply.jsx';
import { reconcileWithExisting } from '../lib/money-workbook-staging.js';
import { assessBooks } from '../lib/money-review-decisions.js';
import { balanceCheckpointRow } from '../lib/financial-engineering.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const TODAY = '2026-12-16';
const accounts = [{ id: 'a1', name: 'Alpha Checking', type: 'checking', balance: 0 }];
const pkg = {
  fileName: 'synthetic.xlsx',
  actual: [
    {
      stageId: 's1',
      date: '2026-12-10',
      account: 'Alpha Checking',
      amount: -40,
      description: 'Store one',
      category: 'Groceries',
      fundingEntity: 'Personal',
      economicEntity: 'Personal',
      flags: [],
      sourceRef: { sheet: 'Actual bank activity', row: 5 },
    },
    {
      stageId: 's2',
      date: '2026-12-11',
      account: 'Alpha Checking',
      amount: -9,
      description: 'Store two',
      category: 'Groceries',
      fundingEntity: 'Personal',
      economicEntity: 'Personal',
      flags: [],
      sourceRef: { sheet: 'Actual bank activity', row: 6 },
    },
  ],
  review: [],
  projected: [],
  deferred: [],
  rent: [],
  goals: [],
  pending: [],
  debts: [],
  accounts: [],
};
const decisions = { accountMap: { 'Alpha Checking': 'a1' }, answers: {} };
let root, host;
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
});

describe('approve → save → reload → repeat', () => {
  it('saves only after approval, the saved copy holds the rows, and a repeat adds nothing', async () => {
    const saved = { transactions: [{ id: 'cp', ...balanceCheckpointRow('a1', 500, '2026-12-05', { basis: 'available' }) }] };
    const storage = { get: async () => ({ value: JSON.stringify({ data: saved }) }) };
    const money = { data: { accounts, transactions: saved.transactions } };
    money.commitImportedRows = async (rows) => {
      saved.transactions = saved.transactions.concat(rows); // the shell's save, then its persistence effect
      money.data = { accounts, transactions: saved.transactions };
      return { total: rows.length, saved: rows.length, failed: 0 };
    };
    money.deleteTransaction = async () => {};
    money.setData = () => {};
    money.addAccounts = () => [];
    money.deleteAccount = () => {};
    const view = async () => {
      const books = assessBooks(money.data, { loaded: true, today: TODAY });
      const recon = reconcileWithExisting(pkg, money.data, { accountMap: decisions.accountMap });
      const coverage = { readyToApply: true };
      await act(async () => {
        root.render(
          createElement(MoneyImportApply, {
            money: { ...money },
            pkg,
            recon,
            decisions,
            coverage,
            books,
            today: TODAY,
            readBack: (ids) => readSavedIds(ids, { storage, key: 'k', tries: 2, gap: 1 }),
          })
        );
      });
    };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await view();
    const q = (id) => host.querySelector(`[data-testid="${id}"]`);
    expect(q('import-apply-btn').disabled).toBe(true); // not approved yet
    expect(q('import-summary').textContent).toContain('2 to add');
    expect(saved.transactions).toHaveLength(1);
    await act(async () => q('import-approve').click());
    await act(async () => q('import-apply-btn').click());
    expect(q('import-result').textContent).toMatch(/Imported 2 bank rows and confirmed them in the saved copy/);
    expect(saved.transactions.map((t) => t.id)).toEqual(expect.arrayContaining(['wb-s1', 'wb-s2']));
    await view(); // reload: the saved records are what the screen reads
    expect(q('import-summary').textContent).toContain('0 to add');
    expect(q('import-summary').textContent).toContain('2 skipped as duplicates');
    expect(q('import-batches').textContent).toContain('2 bank rows');
  });
});

describe('small test batch checkbox', () => {
  it('limits the summary to one row and asks for approval again', async () => {
    const saved = { transactions: [{ id: 'cp', ...balanceCheckpointRow('a1', 500, '2026-12-05', { basis: 'available' }) }] };
    const money = { data: { accounts, transactions: saved.transactions }, commitImportedRows: async () => ({}), deleteTransaction: async () => {}, setData: () => {}, addAccounts: () => [], deleteAccount: () => {} };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const books = assessBooks(money.data, { loaded: true, today: TODAY });
    const recon = reconcileWithExisting(pkg, money.data, { accountMap: decisions.accountMap });
    await act(async () => {
      root.render(createElement(MoneyImportApply, { money, pkg, recon, decisions, coverage: { readyToApply: true }, books, today: TODAY }));
    });
    const q = (id) => host.querySelector(`[data-testid="${id}"]`);
    expect(q('import-summary').textContent).toContain('2 to add');
    await act(async () => q('import-approve').click());
    await act(async () => q('import-small').click());
    expect(q('import-summary').textContent).toContain('1 to add');
    expect(q('import-approve').checked).toBe(false);
    expect(q('import-apply-btn').disabled).toBe(true);
  });
});
