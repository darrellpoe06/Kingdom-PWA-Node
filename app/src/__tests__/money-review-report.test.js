// DR-1883: the one summary for approval and the full review text. Synthetic data only.
import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import { readWorkbookSheets, stageWorkbook, reconcileWithExisting } from '../lib/money-workbook-staging.js';
import { buildApprovalSummary, approvalLines, buildReviewReport, compareDebts } from '../lib/money-review-report.js';

function pkgFixture() {
  const wb = XLSX.utils.book_new();
  const add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
  add('Accounts', [
    ['Account', 'Entity', 'Available balance', 'As of', 'Status', 'Source / note'],
    ['Alpha Checking', 'Personal', 1000, '2026-12-13 06:00', 'Prior-day screenshot', 'ZEBRA-SOURCE'],
    ['Gamma', 'Excluded', null, null, 'Unknown', 'x'],
  ]);
  add('Actual bank activity', [
    ['Record ID', 'Posting date', 'Account', 'Entity', 'Description', 'Category', 'Signed amount', 'Notes'],
    ['r1', '2026-11-05', 'Alpha Checking', 'Personal', 'Grocery Mart', 'Groceries', -10, 'ZEBRA-NOTE'],
    ['r2', '2026-11-06', 'Alpha Checking', 'Personal', 'Cash App*Someone', 'Cash App – confirm rental / transfer', 50, ''],
    ['r3', '2026-11-07', 'Alpha Checking', 'Personal', 'Gas Station', 'Fuel', -30, ''],
  ]);
  add('Debt register', [
    ['Creditor', 'Entity', 'Balance', 'Minimum', 'Due', 'Notes', 'Status', 'Source'],
    ['Loan 5312', 'Personal', 1000, 50, 'Dec 25', 'a note', 'Reported', 'src'],
    ['Loan 5342', 'Personal', 2000, 60, 'Dec 25', '', 'Reported', 'src'],
  ]);
  return stageWorkbook(readWorkbookSheets(XLSX, wb), { fileName: 'fixture.xlsx', today: '2026-12-14' });
}
const existing = {
  accounts: [{ id: 'acc1', name: 'Alpha Checking' }],
  transactions: [{ id: 'e1', accountId: 'acc1', date: '2026-11-05', amount: -10, description: 'Grocery Mart' }],
  debts: [{ id: 'd1', name: 'Loan 5312' }],
};

describe('the one summary for approval', () => {
  it('counts additions, duplicates, conflicts and not-compared separately and applies nothing', () => {
    const pkg = pkgFixture();
    const recon = reconcileWithExisting(pkg, existing);
    const s = buildApprovalSummary(pkg, recon, existing);
    expect(s.transactions.total).toBe(3);
    expect(s.transactions.duplicates).toBe(1);
    expect(s.transactions.additions).toBe(2);
    expect(s.readyToApply).toBe(false);
    expect(s.applied).toBe(false);
    expect(s.blockers.join(' ')).toMatch(/verified backup/);
  });
  it('PROVEN-TO-CATCH: a loan with a different number is a different loan, not a duplicate', () => {
    const pkg = pkgFixture();
    const d = compareDebts(pkg, existing.debts);
    expect(d).toMatchObject({ total: 2, duplicates: 1, additions: 1, additionNames: ['Loan 5342'] });
  });
  it('before any comparison it says the workbook has not been compared', () => {
    const pkg = pkgFixture();
    const s = buildApprovalSummary(pkg, null, { debts: [] });
    expect(s.blockers[0]).toMatch(/has not been compared/);
    expect(s.transactions.additions).toBe(0);
  });
  it('balances are counted from the data, not asserted', () => {
    const s = buildApprovalSummary(pkgFixture(), null, {});
    expect(s.accounts).toMatchObject({ snapshots: 2, verified: 0, outdated: 1, unknown: 1 });
    expect(approvalLines(s).join(' ')).toMatch(/0 verified, 1 outdated, 1 unknown/);
  });
  it('projected, rent and evidence are kept out of the additions', () => {
    const s = buildApprovalSummary(pkgFixture(), null, {});
    expect(s.heldBack.note).toMatch(/never imported as transactions/);
  });
});

describe('the full review text', () => {
  it('carries the workbook notes and sources, and the source row of every item', () => {
    const pkg = pkgFixture();
    const text = buildReviewReport(pkg, reconcileWithExisting(pkg, existing), existing, { generatedAt: new Date('2026-12-15T00:00:00Z') });
    expect(text).toMatch(/ZEBRA-SOURCE/);
    expect(text).toMatch(/a note/);
    expect(text).toMatch(/Nothing here has been applied/);
    expect(text).toMatch(/Accounts row 2/);
    expect(text).toMatch(/Cash App rows to match/);
  });
  it('is deterministic for the same package and time', () => {
    const pkg = pkgFixture();
    const t = new Date('2026-12-15T00:00:00Z');
    expect(buildReviewReport(pkg, null, {}, { generatedAt: t })).toBe(buildReviewReport(pkg, null, {}, { generatedAt: t }));
  });
});
