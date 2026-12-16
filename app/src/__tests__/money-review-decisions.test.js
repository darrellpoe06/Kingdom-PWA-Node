// The checks behind the review answers (synthetic data only).
import { describe, it, expect } from 'vitest';
import {
  assessBooks,
  buildDecisionItems,
  decisionStatus,
  emptyDecisions,
  setAnswer,
  setAccount,
  isAnswered,
  backupCoverage,
  memoryDecisionStore,
} from '../lib/money-review-decisions.js';

const pkg = {
  accounts: [{ account: 'Alpha' }],
  debts: [{ creditor: 'X' }],
  actual: [{ stageId: 's1', date: '2026-11-05', account: 'Alpha', amount: -10, description: 'Mystery' }],
  review: [
    { id: 'rv1', kind: 'workbook-review', severity: 'blocking', title: 'Rent', detail: 'unit count differs', sheet: 'Needs Review', sourceRow: 4 },
    { id: 'rv2', kind: 'classification', severity: 'review', title: 'x' },
  ],
};
const recon = {
  accountMap: [{ workbookAccount: 'Alpha', accountId: 'a1', basis: 'name' }],
  counts: { new: 3, duplicate: 1 },
  review: [{ id: 'pd1', kind: 'probable-duplicate', refId: 's1', title: 'Mystery', detail: 'same amount', candidates: ['t1'] }],
};
const data = { accounts: [{ id: 'a1', name: 'Alpha' }], transactions: [{ id: 't1', accountId: 'a1', date: '2026-11-05', amount: -10 }], debts: [] };

describe('assessBooks: "0 already in your books" is not proof of new', () => {
  it('withholds the comparison when records have not loaded, are demo, or are empty', () => {
    expect(assessBooks(data, { loaded: false }).canCompare).toBe(false);
    expect(assessBooks(data, { loaded: false }).state).toBe('not-loaded');
    expect(assessBooks(data, { demo: true }).state).toBe('demo');
    for (const d of [
      {},
      { accounts: [], transactions: [] },
      { accounts: [{ id: 'a' }], transactions: [] },
      { accounts: [], transactions: [{ id: 't', date: '2026-01-01' }] },
    ]) {
      const r = assessBooks(d, { loaded: true });
      expect(r.state).toBe('empty');
      expect(r.canCompare).toBe(false);
      expect(r.headline).toMatch(/every workbook row would look new/);
    }
  });
  it('compares loaded real records and warns when they end long before today', () => {
    const r = assessBooks(data, { loaded: true, today: '2026-12-16' });
    expect(r.canCompare).toBe(true);
    expect(r.newest).toBe('2026-11-05');
    expect(r.warnings).toEqual([]);
    const old = assessBooks(data, { loaded: true, today: '2027-02-20' });
    expect(old.canCompare).toBe(true);
    expect(old.warnings[0]).toMatch(/end on 2026-11-05/);
  });
});

describe('decisions', () => {
  it('lists accounts, possible duplicates with the saved row, and only the blocking review items', () => {
    const items = buildDecisionItems(pkg, recon, data);
    expect(items.accounts).toHaveLength(1);
    expect(items.duplicates).toHaveLength(1);
    expect(items.duplicates[0].existing.id).toBe('t1');
    expect(items.duplicates[0].row.description).toBe('Mystery');
    expect(items.blocking.map((b) => b.id)).toEqual(['rv1']);
  });
  it('counts an answer only when it is complete; a correction needs its text', () => {
    const items = buildDecisionItems(pkg, recon, data);
    let d = emptyDecisions();
    expect(decisionStatus(items, d).open).toBe(3);
    d = setAccount(d, 'Alpha', 'a1');
    d = setAnswer(d, 'pd1', { choice: 'same' });
    d = setAnswer(d, 'rv1', { choice: 'correct' });
    expect(isAnswered('blocking', d.answers.rv1)).toBe(false);
    expect(decisionStatus(items, d).open).toBe(1);
    d = setAnswer(d, 'rv1', { note: '10 units' });
    expect(decisionStatus(items, d).allAnswered).toBe(true);
    expect(setAccount(d, 'Alpha', '').accountMap).toEqual({});
  });
  it('saves and reloads from the device store', async () => {
    const st = memoryDecisionStore();
    const d = setAnswer(emptyDecisions(), 'pd1', { choice: 'different' });
    await st.save(d);
    expect((await st.load()).answers.pd1.choice).toBe('different');
  });
});

describe('backupCoverage', () => {
  it('names the import keys, requires a matching verified copy, and never reads as ready', () => {
    const none = backupCoverage(pkg, recon, data, { verifiedExport: null });
    expect(none.rows.map((r) => r.key)).toEqual(['accounts', 'transactions', 'debts']);
    expect(none.protectsDeviceHeldRecords).toBe(false);
    expect(none.reasons[0]).toMatch(/No verified encrypted copy/);
    const ok = backupCoverage(pkg, recon, data, { verifiedExport: { counts: { accounts: 1, transactions: 1, debts: 0 } } });
    expect(ok.protectsDeviceHeldRecords).toBe(true);
    expect(ok.protectsAllRecords).toBe(false);
    expect(ok.readyToApply).toBe(false);
    expect(ok.reasons.join(' ')).toMatch(/NAS database/);
    const stale = backupCoverage(pkg, recon, data, { verifiedExport: { counts: { accounts: 1, transactions: 9, debts: 0 } } });
    expect(stale.protectsDeviceHeldRecords).toBe(false);
    expect(stale.reasons[0]).toMatch(/changed after/);
  });
});
