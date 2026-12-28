// The Books upload approval path for a bank download: the counts shown, the rows saved, repeat-import protection,
// held rows and the historical balance. Synthetic data only; every test drives the real pipeline (planWrite,
// decideRows, commitDoc) rather than a copy of its arithmetic.
import { describe, it, expect } from 'vitest';
import { memoryStore } from '../lib/books-intake-store.js';
import { intakeFiles, decideRows, commitDoc } from '../lib/books-intake-pipeline.js';
import { deriveAccountBalances, balanceCheckpointRow } from '../lib/financial-engineering.js';
import { payeeKey } from '../lib/categorize.js';

const pad = (s, n) => s + ' '.repeat(n);
// 12 plain rows, 11 with long padded descriptions (the bank pads the merchant to a fixed width), one outgoing
// transfer, one generic remote deposit.
function csv() {
  const lines = ['Details,Posting Date,Description,Amount,Type,Balance,Check or Slip #'];
  let bal = 1000;
  const add = (d, desc, amt) => {
    bal = Math.round((bal + amt) * 100) / 100;
    lines.push(`${amt < 0 ? 'DEBIT' : 'CREDIT'},${d},"${desc}",${amt},ACH,${bal.toFixed(2)},`);
  };
  for (let i = 0; i < 12; i += 1) add(`12/${String(1 + i).padStart(2, '0')}/2026`, `COFFEE SHOP ${i}`, -(3 + i));
  for (let i = 0; i < 11; i += 1) add(`12/${String(13 + i).padStart(2, '0')}/2026`, `POS DEBIT ${pad(`WIDGET MART ${i}`, 220)}IL    62${i}`, -(20 + i));
  add('12/24/2026', 'ONLINE TRANSFER TO ACME HOLDINGS ...3200 TRANSACTION#: 99', -500);
  add('12/25/2026', 'REMOTE ONLINE DEPOSIT # 1', 250);
  return lines.join('\n');
}
const file = (text = csv()) => ({
  name: 'Chase7206_Activity.csv',
  type: 'text/csv',
  size: text.length,
  text: async () => text,
  arrayBuffer: async () => new TextEncoder().encode(text).buffer,
});
const known = (extra = {}) => ({
  accounts: [{ id: 'a1', name: 'Personal Chase', fragment: '7206', type: 'checking', balance: 0, entityId: 'e1' }],
  entities: [{ id: 'e1', name: 'Personal', type: 'personal' }],
  transactions: [],
  ...extra,
});
const ctx = (k) => ({ store: memoryStore(), known: k, today: '2026-12-28' });
const open = async (k) => {
  const c = ctx(k);
  const [d] = await intakeFiles([file()], c);
  return { d, c };
};
const counts = (d) => {
  const c = {};
  for (const s of d.plan.rowStatuses) c[s.status] = (c[s.status] || 0) + 1;
  return c;
};
const sink = () => {
  const saved = [];
  return {
    saved,
    sinks: {
      commitImportedRows: async (rows) => {
        saved.push(...rows);
        return { total: rows.length, saved: rows.length };
      },
    },
  };
};
const RULES = { [payeeKey('REMOTE ONLINE DEPOSIT # 1')]: 'salary', [payeeKey('ONLINE TRANSFER TO ACME HOLDINGS ...3200 TRANSACTION#: 99')]: 'salary' };

describe('the counts match what approval saves', () => {
  it('a first import: every long padded row counts as new, none as already saved, and the button count equals the rows saved', async () => {
    const { d, c } = await open(known());
    expect(d.read.rows).toHaveLength(25);
    expect(counts(d)).toEqual({ new: 25 });
    expect(d.plan.rows).toHaveLength(25);
    const { saved, sinks } = sink();
    await commitDoc(d, { store: c.store, sinks, known: c.known });
    expect(saved).toHaveLength(25);
  });
  it('rows already in the books are counted once, and the saved rows are exactly the new ones', async () => {
    const first = await open(known());
    const saved1 = sink();
    await commitDoc(first.d, { store: first.c.store, sinks: saved1.sinks, known: first.c.known });
    const k = known({ transactions: saved1.saved.slice(0, 9).concat(saved1.saved.slice(14, 16)) }); // short and long descriptions both
    const { d, c } = await open(k);
    const n = counts(d);
    expect(n.duplicate).toBe(11);
    expect(n.new).toBe(14);
    expect(d.plan.rows).toHaveLength(14);
    expect(d.plan.duplicates).toBe(11);
    const s2 = sink();
    await commitDoc(d, { store: c.store, sinks: s2.sinks, known: c.known });
    expect(s2.saved).toHaveLength(14);
  });
  it('Add none saves nothing', async () => {
    const { d, c } = await open(known());
    const none = Object.fromEntries(d.plan.rowStatuses.filter((s) => s.status !== 'duplicate').map((s) => [s.index, { exclude: true }]));
    const d2 = await decideRows(d, none, c);
    expect(d2.plan.rows).toHaveLength(0);
    const { saved, sinks } = sink();
    await commitDoc(d2, { store: c.store, sinks, known: c.known });
    expect(saved).toHaveLength(0);
  });
  it('only the ticked rows are saved, and every status has a matching planned row', async () => {
    const { d, c } = await open(known());
    const none = Object.fromEntries(d.plan.rowStatuses.map((s) => [s.index, { exclude: true }]));
    const pick = d.plan.rowStatuses.filter((s) => /WIDGET MART/.test(s.row.description)).slice(0, 3);
    const d2 = await decideRows(d, { ...none, ...Object.fromEntries(pick.map((s) => [s.index, { exclude: false }])) }, c);
    expect(counts(d2)).toEqual({ new: 3, excluded: 22 });
    const { saved, sinks } = sink();
    await commitDoc(d2, { store: c.store, sinks, known: c.known });
    expect(saved).toHaveLength(3);
    expect(saved.every((r) => /WIDGET MART/.test(r.description))).toBe(true);
  });
});

describe('repeat-import protection', () => {
  it('importing the same file again adds nothing and a second tap adds nothing', async () => {
    const first = await open(known());
    const a = sink();
    await commitDoc(first.d, { store: first.c.store, sinks: a.sinks, known: first.c.known });
    expect(a.saved).toHaveLength(25);
    const again = await open(known({ transactions: a.saved }));
    expect(counts(again.d)).toEqual({ duplicate: 25 });
    expect(again.d.plan.rows).toHaveLength(0);
    const b = sink();
    await commitDoc(again.d, { store: again.c.store, sinks: b.sinks, known: again.c.known });
    expect(b.saved).toHaveLength(0);
  });
});

describe('rows needing review stay out until resolved; saved rules are not changed', () => {
  const heldIdx = (d) => d.plan.rowStatuses.filter((s) => s.status === 'held').map((s) => s.index);
  it('an outgoing transfer and a generic deposit that a saved Salary rule would label are held, and the rule is untouched', async () => {
    const k = known({ categoryRules: RULES });
    const before = JSON.stringify(k.categoryRules);
    const { d, c } = await open(k);
    expect(counts(d)).toEqual({ new: 23, held: 2 });
    expect(d.plan.rows).toHaveLength(23);
    const held = d.plan.rowStatuses.filter((s) => s.status === 'held');
    expect(held.map((s) => s.row.conflictWhy).sort()).toEqual(['generic', 'out']);
    expect(held.every((s) => s.row.category !== 'salary')).toBe(true);
    const { saved, sinks } = sink();
    await commitDoc(d, { store: c.store, sinks, known: c.known });
    expect(saved).toHaveLength(23);
    expect(saved.some((r) => /TRANSFER TO ACME|REMOTE ONLINE DEPOSIT/.test(r.description))).toBe(false);
    expect(JSON.stringify(c.known.categoryRules)).toBe(before);
  });
  it('Add all does not resolve a held row; choosing a category or ticking it does', async () => {
    const k = known({ categoryRules: RULES });
    const { d, c } = await open(k);
    const all = Object.fromEntries(d.plan.rowStatuses.map((s) => [s.index, {}]));
    const d2 = await decideRows(d, all, c);
    expect(heldIdx(d2)).toHaveLength(2);
    const [i1, i2] = heldIdx(d2);
    const d3 = await decideRows(d2, { [i1]: { category: 'transfer' }, [i2]: { exclude: false, resolved: true } }, c);
    expect(counts(d3)).toEqual({ new: 25 });
    expect(d3.plan.rows).toHaveLength(25);
    expect(d3.plan.rowStatuses.find((s) => s.index === i1).row.category).toBe('transfer');
  });
  it('without those rules nothing is held', async () => {
    const { d } = await open(known());
    expect(counts(d)).toEqual({ new: 25 });
  });
});

describe('historical balance', () => {
  const day = (s) => new Date(`${s}T12:00:00`);
  it('rows dated on or before the verified checkpoint do not move the balance; rows after it do', async () => {
    const cp = balanceCheckpointRow('a1', 600, '2026-12-20', { basis: 'available', source: 'test' });
    const k = known({ transactions: [cp] });
    const { d, c } = await open(k);
    const { saved, sinks } = sink();
    await commitDoc(d, { store: c.store, sinks, known: c.known });
    expect(saved).toHaveLength(25);
    expect(saved.some((r) => r.category === 'balance-checkpoint')).toBe(false); // an export never writes a checkpoint
    const data = { accounts: k.accounts, transactions: [cp, ...saved] };
    const after = saved.filter((r) => r.date > '2026-12-20').reduce((n, r) => n + r.amount, 0);
    expect(deriveAccountBalances(data, day('2026-12-28'))['a1']).toBe(Math.round((600 + after) * 100) / 100);
    expect(deriveAccountBalances({ accounts: k.accounts, transactions: [cp] }, day('2026-12-28'))['a1']).toBe(600);
  });
});
