// money-screenshot-e2e.test.js — screenshot → review → approve → saved records → engine → daily plan.
// Synthetic accounts and rows only. Extraction alone proves nothing; this walks the saved data
// through Safe to Spend and the day-by-day plan and fails if any of them disagree.
import { describe, it, expect, vi } from 'vitest';
import { memoryStore } from '../lib/books-intake-store.js';
import { intakeFiles, answer, commitDoc, canWrite } from '../lib/books-intake-pipeline.js';
import { buildSafeToSpend } from '../lib/safe-to-spend.js';
import { dailyPaymentPlan } from '../lib/daily-payment-plan.js';

const fakeFile = (name, type, body) => ({
  name,
  type,
  size: body.length,
  text: async () => body,
  arrayBuffer: async () => new TextEncoder().encode(body).buffer,
});
const SHOT = [
  'Chase',
  'TOTAL CHECKING (...7206)',
  'Available balance',
  '$5,774.00',
  'Present balance $6,524.00',
  'as of Nov 5, 2026',
  'Transactions',
  'Pending',
  'Nov 5  Zelle payment to Someone JPM99D23RK9R  -$750.00',
  'Posted',
  'Nov 4  CASH APP*DARRELL POE  +$700.00',
  'Nov 3  UIUC PAYROLL DIRECT DEP  $1,912.40',
].join('\n');
const OTHER = ['Chase', 'SAVINGS (...9999)', 'Available balance', '$100.00', 'as of Nov 5, 2026', 'Transactions', 'Nov 4  INTEREST  +$0.10'].join('\n');
const ACCOUNTS = [
  { id: 'a-7206', name: 'Chase 7206', fragment: '7206', type: 'checking', entityId: 'e-personal', balance: 0 },
  { id: 'a-3322', name: 'Chase 3322', fragment: '3322', type: 'checking', entityId: 'e-poeprops', balance: 0 },
];
const ENTITIES = [
  { id: 'e-personal', name: 'Personal', type: 'personal' },
  { id: 'e-poeprops', name: 'Poe Properties LLC', type: 'business' },
];
const ctx = (store, transactions = []) => ({
  store,
  hint: 'overview',
  known: { accounts: ACCOUNTS, entities: ENTITIES, transactions },
  reader: async (f) => ({ text: await f.text(), method: 'text' }),
});
const at = (y, m, d) => new Date(y, m - 1, d, 12);
function ledgerSinks(ledger, addAccount = vi.fn()) {
  return {
    addAccount,
    commitImportedRows: async (rows) => {
      rows.forEach((r) => ledger.push({ id: `t-${ledger.length}`, ...r }));
      return { saved: rows.length };
    },
  };
}
const dataOf = (ledger) => ({
  entities: ENTITIES,
  accounts: ACCOUNTS,
  transactions: ledger,
  recurringObligations: [],
  inflows: { salaries: [], rentals: [] },
  moneyPlan: { settings: { reserveByEntity: { personal: 1000 } } },
});

describe('screenshot workflow, end to end', () => {
  it('matches the existing account by its last four even though the label differs, and creates nothing', async () => {
    const store = memoryStore();
    const ledger = [];
    const sinks = ledgerSinks(ledger);
    const [doc] = await intakeFiles([fakeFile('s.jpg', 'image/jpeg', SHOT)], ctx(store));
    expect(doc.matched.account).toMatchObject({ accountId: 'a-7206', certain: true });
    expect(doc.matched.entity).toMatchObject({ entityId: 'e-personal' });
    const out = await commitDoc(doc, { store, sinks, known: { accounts: ACCOUNTS, entities: ENTITIES, transactions: [] } });
    expect(out.status).toBe('added');
    expect(sinks.addAccount).not.toHaveBeenCalled();
    expect(ledger.every((t) => t.accountId === 'a-7206')).toBe(true);
  });

  it('keeps the available balance apart from transaction amounts, dates it, and does not take the pending row out again', async () => {
    const store = memoryStore();
    const ledger = [];
    const [doc] = await intakeFiles([fakeFile('s.jpg', 'image/jpeg', SHOT)], ctx(store));
    expect(doc.plan.checkpoint).toMatchObject({ balance: 5774, day: '2026-11-05', basis: 'available' });
    await commitDoc(doc, { store, sinks: ledgerSinks(ledger), known: { accounts: ACCOUNTS, entities: ENTITIES, transactions: [] } });
    const cp = ledger.filter((t) => t.category === 'balance-checkpoint');
    expect(cp).toHaveLength(1);
    expect(cp[0].amount).toBe(0); // a balance is never an amount
    expect(cp[0].reconciliation).toMatchObject({ balance: 5774, basis: 'available' });
    const pend = ledger.find((t) => /someone/i.test(t.description));
    expect(pend && pend.pending).toBe(true);
    const r = buildSafeToSpend(dataOf(ledger), { currentDate: at(2026, 11, 5), period: '7d', scope: 'personal' });
    expect(r.lines.availableCash).toBe(5774); // 750 pending is already inside the available balance
    expect(r.balanceSources.find((b) => b.id === 'a-7206')).toMatchObject({ verifiedOn: '2026-11-05', verifiedBalance: 5774 });
  });

  it('after approval, Safe to Spend and the day-by-day plan read the same saved balance', async () => {
    const store = memoryStore();
    const ledger = [];
    const [doc] = await intakeFiles([fakeFile('s.jpg', 'image/jpeg', SHOT)], ctx(store));
    await commitDoc(doc, { store, sinks: ledgerSinks(ledger), known: { accounts: ACCOUNTS, entities: ENTITIES, transactions: [] } });
    const data = dataOf(ledger);
    const sts = buildSafeToSpend(data, { currentDate: at(2026, 11, 5), period: '7d', scope: 'personal' });
    const plan = dailyPaymentPlan(data, { currentDate: at(2026, 11, 5), days: 14 });
    expect(plan.status).not.toBe('unavailable');
    expect(plan.rows).toHaveLength(15);
    const day0 = plan.rows[0];
    const personal = day0.pockets.find((p) => /personal/i.test(p.label) || /personal/i.test(p.id));
    expect(personal).toBeTruthy();
    expect(personal.cash).toBe(sts.lines.availableCash);
    expect(personal.cash).toBe(5774);
    // before the approval the same code has nothing verified to show
    const empty = buildSafeToSpend(dataOf([]), { currentDate: at(2026, 11, 5), period: '7d', scope: 'personal' });
    expect(empty.lines.availableCash).not.toBe(5774);
  });

  it('uploading the same screenshot again adds nothing', async () => {
    const store = memoryStore();
    const ledger = [];
    const known = () => ({ accounts: ACCOUNTS, entities: ENTITIES, transactions: ledger });
    const [first] = await intakeFiles([fakeFile('s.jpg', 'image/jpeg', SHOT)], ctx(store));
    await commitDoc(first, { store, sinks: ledgerSinks(ledger), known: known() });
    const n = ledger.length;
    const [again] = await intakeFiles([fakeFile('s2.jpg', 'image/jpeg', SHOT)], ctx(store, ledger));
    expect(again.plan.rows).toHaveLength(0);
    expect(again.plan.checkpointAlreadyRecorded).toBe(true);
    await commitDoc(again, { store, sinks: ledgerSinks(ledger), known: known() });
    expect(ledger.length).toBe(n);
  });

  it('a screenshot whose digits match no account asks which existing account, never writes first, and creates nothing unless told to', async () => {
    const store = memoryStore();
    const ledger = [];
    const sinks = ledgerSinks(ledger);
    const [doc] = await intakeFiles([fakeFile('o.jpg', 'image/jpeg', OTHER)], ctx(store));
    expect(doc.matched.account.accountId).toBeFalsy();
    const q = doc.questions.find((x) => x.field === 'account');
    expect(q && q.status).toBe('open');
    const values = q.suggestions.map((o) => o.value);
    expect(values).toContain('account:a-7206');
    expect(values).toContain('account:a-3322');
    expect(values[values.length - 1]).toBe('create'); // a new account is the last choice, never the first
    expect(canWrite(doc)).toBe(false);
    expect(ledger).toHaveLength(0);
    expect(sinks.addAccount).not.toHaveBeenCalled();
    const picked = await answer(doc, q.id, 'account:a-7206', ctx(store));
    expect(picked.plan.accountId).toBe('a-7206');
    await commitDoc(picked, { store, sinks, known: { accounts: ACCOUNTS, entities: ENTITIES, transactions: [] } });
    expect(sinks.addAccount).not.toHaveBeenCalled();
    expect(ledger.length).toBeGreaterThan(0);
    expect(ledger.every((t) => t.accountId === 'a-7206')).toBe(true);
  });
});
