// money-workbook-apply.test.js — the approved part of a staged workbook becomes saved records.
// Synthetic accounts and rows only. Covers eligibility, the balance-safety hold, idempotence,
// rollback, read-back, and that the balance engine, Safe to Spend and the daily plan read the result.
import { describe, it, expect, vi } from 'vitest';
import { planImport, buildRows, applyImport, undoImport, rowId } from '../lib/money-workbook-apply.js';
import { reconcileWithExisting } from '../lib/money-workbook-staging.js';
import { backupCoverage } from '../lib/money-review-decisions.js';
import { balanceCheckpointRow, deriveAccountBalances } from '../lib/financial-engineering.js';
import { buildSafeToSpend } from '../lib/safe-to-spend.js';
import { dailyPaymentPlan } from '../lib/daily-payment-plan.js';

const TODAY = '2026-12-16';
const at = (y, m, d) => new Date(y, m - 1, d, 12);
const row = (id, o = {}) => ({
  stageId: id,
  date: '2026-12-10',
  account: 'Alpha Checking',
  amount: -40,
  description: `Store ${id}`,
  category: 'Groceries',
  fundingEntity: 'Personal',
  economicEntity: 'Personal',
  flags: [],
  sourceRef: { sheet: 'Actual bank activity', row: 5 },
  ...o,
});
const pkg = (actual) => ({
  fileName: 'synthetic.xlsx',
  actual,
  review: [{ id: 'rv1', kind: 'workbook-review', severity: 'blocking', title: 'x' }],
  projected: [{}, {}],
  deferred: [{}],
  rent: [],
  goals: [],
  pending: [{}],
  debts: [{}],
  accounts: [{}],
});
const accounts = [
  { id: 'a1', name: 'Alpha Checking', type: 'checking', entityId: 'e1', balance: 0 },
  { id: 'a2', name: 'Beta Savings', type: 'savings', entityId: 'e1', balance: 0 },
];
const base = () => ({
  accounts,
  transactions: [{ id: 'cp1', ...balanceCheckpointRow('a1', 1000, '2026-12-05', { basis: 'available' }) }],
});
const decisions = { accountMap: { 'Alpha Checking': 'a1', 'Beta Savings': 'a2' }, answers: {} };
const planFor = (actual, data = base(), dec = decisions) => {
  const p = pkg(actual);
  const recon = reconcileWithExisting(p, data, { accountMap: dec.accountMap });
  return { p, recon, plan: planImport(p, recon, dec, data, { today: TODAY }) };
};

describe('planImport', () => {
  it('adds confirmed actual rows, keeps descriptions, entities, sources and actual status', () => {
    const { plan } = planFor([row('s1'), row('s2', { date: '2026-12-12', amount: 250, description: 'Cash App*Someone', category: 'Cash App – confirm' })]);
    expect(plan.additions).toBe(2);
    expect(plan.updates).toBe(0);
    const rows = buildRows(plan.add, { today: TODAY, batch: 'b1', fileName: 'synthetic.xlsx' });
    expect(rows[0]).toMatchObject({
      id: rowId('s1'),
      accountId: 'a1',
      status: 'actual',
      source: 'workbook',
      description: 'Store s1',
      category: 'Groceries',
      fundingEntity: 'Personal',
      economicEntity: 'Personal',
      importBatch: 'b1',
    });
    expect(rows[0].sourceRef).toEqual({ file: 'synthetic.xlsx', sheet: 'Actual bank activity', row: 5 });
    expect(rows[1].category).toBe('other'); // a review marker is not a category
    expect(rows[1].workbookCategory).toMatch(/Cash App/);
    expect(rows[1].needsReview).toBe(true);
    expect(rows[1].amount).toBe(250); // never relabelled as income or changed
  });
  it('holds rows whose account is unconfirmed or has no verified balance (they would be counted twice)', () => {
    const { plan } = planFor([row('s1'), row('s2', { account: 'Beta Savings' }), row('s3', { account: 'Gamma' })]);
    expect(plan.additions).toBe(1);
    const reasons = plan.held.map((h) => h.reason).join('|');
    expect(reasons).toMatch(/no verified balance/);
    expect(reasons).toMatch(/account has not been confirmed/);
  });
  it("skips duplicates, honours the owner's answer on a possible duplicate, and holds unanswered ones", () => {
    const data = base();
    data.transactions.push({ id: 't9', accountId: 'a1', date: '2026-12-10', amount: -40, description: 'Store s1' });
    data.transactions.push({ id: 't8', accountId: 'a1', date: '2026-12-11', amount: -12.5, description: 'Totally other' });
    const actual = [row('s1'), row('s2', { date: '2026-12-11', amount: -12.5, description: 'Shell fuel' })];
    const first = planFor(actual, data);
    expect(first.plan.skippedDuplicates.map((d) => d.stageId)).toEqual(['s1']);
    expect(first.plan.held[0].reason).toMatch(/possible duplicate/);
    const item = first.recon.review.find((i) => i.kind === 'probable-duplicate');
    const same = planFor(actual, data, { ...decisions, answers: { [item.id]: { choice: 'same' } } });
    expect(same.plan.skippedDuplicates.map((d) => d.stageId).sort()).toEqual(['s1', 's2']);
    const diff = planFor(actual, data, { ...decisions, answers: { [item.id]: { choice: 'different' } } });
    expect(diff.plan.additions).toBe(1);
  });
  it('shows the balance effect: rows on or before the checkpoint change nothing, later rows do', () => {
    const { plan } = planFor([row('s1', { date: '2026-12-03', amount: -30 }), row('s2', { date: '2026-12-10', amount: -40 })]);
    expect(plan.effect).toHaveLength(1);
    expect(plan.effect[0]).toMatchObject({ before: 1000, after: 960, change: -40 });
  });
  it('lists what stays staged and the unanswered blocking items', () => {
    const { plan } = planFor([row('s1')]);
    expect(plan.stagedNotImported).toMatchObject({ projected: 2, deferred: 1, pending: 1, debts: 1 });
    expect(plan.unresolvedItems).toBe(1);
  });
  it('is a repeat-safe: after applying, a second plan adds nothing', async () => {
    const data = base();
    const actual = [row('s1'), row('s2', { date: '2026-12-12', amount: 20 })];
    const { plan } = planFor(actual, data);
    const commit = async (rows) => (data.transactions.push(...rows), { total: rows.length, saved: rows.length, failed: 0 });
    const out = await applyImport(plan, { commit, remove: async () => {}, today: TODAY, batch: 'b1' });
    expect(out).toMatchObject({ ok: true, added: 2 });
    const again = planFor(actual, data);
    expect(again.plan.additions).toBe(0);
    expect(again.plan.skippedDuplicates).toHaveLength(2);
  });
});

describe('applyImport: no partial changes', () => {
  const plan3 = () => planFor([row('s1'), row('s2', { amount: -5 }), row('s3', { amount: -6 })]).plan;
  it('removes every row it added when the save reports a failure', async () => {
    const remove = vi.fn(async () => {});
    const out = await applyImport(plan3(), { commit: async (r) => ({ total: r.length, saved: r.length - 1, failed: 1 }), remove, today: TODAY, batch: 'b' });
    expect(out.ok).toBe(false);
    expect(out.error).toMatch(/Nothing changed/);
    expect(remove).toHaveBeenCalledWith(['wb-s1', 'wb-s2', 'wb-s3']);
  });
  it('removes them when the save throws, or when the saved copy is missing a row', async () => {
    const remove = vi.fn(async () => {});
    const thrown = await applyImport(plan3(), {
      commit: async () => {
        throw new Error('offline');
      },
      remove,
      today: TODAY,
      batch: 'b',
    });
    expect(thrown.ok).toBe(false);
    const missing = await applyImport(plan3(), {
      commit: async (r) => ({ total: r.length, saved: r.length, failed: 0 }),
      readBack: async (ids) => ids.slice(1),
      remove,
      today: TODAY,
      batch: 'b',
    });
    expect(missing.ok).toBe(false);
    expect(missing.error).toMatch(/not in the saved copy/);
    expect(remove).toHaveBeenCalledTimes(2);
  });
  it('says so plainly when even the rollback fails', async () => {
    const out = await applyImport(plan3(), {
      commit: async () => ({ total: 3, saved: 0, failed: 3 }),
      remove: async () => {
        throw new Error('x');
      },
      today: TODAY,
      batch: 'b7',
    });
    expect(out.ok).toBe(false);
    expect(out.error).toMatch(/undo also failed.*b7/);
  });
  it('undo removes exactly the batch', async () => {
    const remove = vi.fn(async () => {});
    expect(await undoImport(['wb-s1'], { remove })).toEqual({ ok: true, removed: 1 });
    expect(remove).toHaveBeenCalledWith(['wb-s1']);
  });
});

describe('backup gate', () => {
  const rc = { counts: { new: 2 } };
  const d = { accounts: [{}], transactions: [{}, {}], debts: [] };
  it('opens only with a verified copy matching the screen AND synced records', () => {
    const copy = { counts: { accounts: 1, transactions: 2, debts: 0 } };
    expect(backupCoverage(pkg([]), rc, d, { verifiedExport: copy, synced: true }).readyToApply).toBe(true);
    expect(backupCoverage(pkg([]), rc, d, { verifiedExport: copy, synced: false }).readyToApply).toBe(false);
    expect(backupCoverage(pkg([]), rc, d, { verifiedExport: null, synced: true }).readyToApply).toBe(false);
    expect(backupCoverage(pkg([]), rc, d, { verifiedExport: { counts: { accounts: 1, transactions: 1, debts: 0 } }, synced: true }).readyToApply).toBe(false);
  });
});

describe('after import the engines read the saved rows', () => {
  it('balance, Safe to Spend and the day-by-day plan agree on the imported rows', async () => {
    const data = { ...base(), entities: [{ id: 'e1', name: 'Personal', type: 'personal' }], recurringObligations: [] };
    const { plan } = planFor([row('s1', { date: '2026-12-10', amount: -40 }), row('s2', { date: '2026-12-12', amount: 300, description: 'Payroll' })], data);
    await applyImport(plan, {
      commit: async (r) => (data.transactions.push(...r), { total: r.length, saved: r.length, failed: 0 }),
      remove: async () => {},
      today: TODAY,
      batch: 'b',
    });
    const bal = deriveAccountBalances(data, at(2026, 12, 16));
    expect(bal.a1).toBe(1260);
    const sts = buildSafeToSpend(data, { currentDate: at(2026, 12, 16) });
    expect(JSON.stringify(sts)).toContain('1260');
    const dp = dailyPaymentPlan(data, { currentDate: at(2026, 12, 16), days: 7 });
    expect(JSON.stringify(dp.rows[0])).toContain('1260');
  });
});

describe('small test batch', () => {
  it('keeps only the newest row and holds the others', () => {
    const p = pkg([row('s1', { date: '2026-12-08' }), row('s2', { date: '2026-12-12', amount: -5 }), row('s3', { date: '2026-12-10', amount: -6 })]);
    const data = base();
    const recon = reconcileWithExisting(p, data, { accountMap: decisions.accountMap });
    const plan = planImport(p, recon, decisions, data, { today: TODAY, limit: 1 });
    expect(plan.add.map((x) => x.stage.stageId)).toEqual(['s2']);
    expect(plan.held.filter((h) => /small test batch/.test(h.reason))).toHaveLength(2);
  });
});
