// DR-1883: the encrypted device copy of the money records, and its checked restore.
// Synthetic data only: this repository is public.
import { describe, it, expect } from 'vitest';
import { webcrypto } from 'node:crypto';
import {
  buildRecordsPayload,
  validatePayload,
  encryptRecords,
  decryptRecords,
  createVerifiedExport,
  describeRestore,
  applyRestore,
  checkPassword,
  isMoneyKey,
  MIN_PASSWORD_LENGTH,
  EXCLUDES,
} from '../lib/money-records-export.js';

const fast = { cryptoImpl: webcrypto, iterations: 1000 };
const PW = 'correct horse battery';

const DATA = () => ({
  accounts: [
    { id: 'a1', name: 'Test Checking', balance: 100 },
    { id: 'a2', name: 'Test Savings', balance: 50 },
  ],
  transactions: [
    { id: 't1', accountId: 'a1', date: '2026-01-02', amount: -12.34, description: 'ZEBRA-MARKER-PAYEE', notes: 'synthetic note' },
    { id: 't2', accountId: 'a1', date: '2026-01-03', amount: 500, description: 'Deposit' },
  ],
  debts: [{ id: 'd1', name: 'Test Loan' }],
  moneyPlan: { settings: { cushion: 1000 } },
  recurringObligations: [],
  prayerRequests: [{ id: 'p1', text: 'not money' }],
  lifePhotos: [{ id: 'x' }],
  church: { name: 'not money' },
});

describe('what the copy takes and what it leaves out', () => {
  it('takes the money collections and names every key it left out', () => {
    const p = buildRecordsPayload(DATA(), { now: new Date('2026-12-15T10:00:00Z') });
    expect(Object.keys(p.records).sort()).toEqual(['accounts', 'debts', 'moneyPlan', 'recurringObligations', 'transactions']);
    expect(p.manifest.keysLeftOut.sort()).toEqual(['church', 'lifePhotos', 'prayerRequests']);
    expect(p.manifest.counts).toEqual({ accounts: 2, transactions: 2, debts: 1, moneyPlan: 1, recurringObligations: 0 });
  });
  it('says in its own manifest that it is a device copy and not a database backup', () => {
    const m = buildRecordsPayload(DATA()).manifest;
    expect(m.scope).toBe('device-only');
    expect(m.notADatabaseBackup).toBe(true);
    expect(EXCLUDES.join(' ')).toMatch(/not a complete database backup/i);
  });
  it('isMoneyKey is a named list plus a narrow pattern, not everything', () => {
    expect(isMoneyKey('transactions')).toBe(true);
    expect(isMoneyKey('prayerRequests')).toBe(false);
    expect(isMoneyKey('church')).toBe(false);
  });
});

describe('encrypt and decrypt', () => {
  it('round-trips with the right password', async () => {
    const payload = buildRecordsPayload(DATA());
    const text = await encryptRecords(payload, PW, fast);
    const back = await decryptRecords(text, PW, fast);
    expect(back.ok).toBe(true);
    expect(back.payload.records.transactions[0].description).toBe('ZEBRA-MARKER-PAYEE');
    expect(back.payload.manifest.counts.accounts).toBe(2);
  });
  it('the file holds no readable record, payee, note or count', async () => {
    const text = await encryptRecords(buildRecordsPayload(DATA()), PW, fast);
    expect(text).not.toMatch(/ZEBRA-MARKER-PAYEE|synthetic note|Test Checking|transactions|counts/);
  });
  it('a wrong password reads nothing', async () => {
    const text = await encryptRecords(buildRecordsPayload(DATA()), PW, fast);
    const back = await decryptRecords(text, 'not the password!!', fast);
    expect(back.ok).toBe(false);
    expect(back.payload).toBeUndefined();
    expect(back.problems[0]).toMatch(/Wrong password, or the file was changed/);
  });
  it('PROVEN-TO-CATCH: one changed byte of ciphertext is refused', async () => {
    const text = await encryptRecords(buildRecordsPayload(DATA()), PW, fast);
    const env = JSON.parse(text);
    const raw = atob(env.ciphertext);
    const flipped = String.fromCharCode(raw.charCodeAt(5) ^ 1);
    env.ciphertext = btoa(raw.slice(0, 5) + flipped + raw.slice(6));
    const back = await decryptRecords(JSON.stringify(env), PW, fast);
    expect(back.ok).toBe(false);
  });
  it('PROVEN-TO-CATCH: a changed checksum is refused even with the right password', async () => {
    const env = JSON.parse(await encryptRecords(buildRecordsPayload(DATA()), PW, fast));
    env.sha256 = '0'.repeat(64);
    const back = await decryptRecords(JSON.stringify(env), PW, fast);
    expect(back.ok).toBe(false);
    expect(back.problems[0]).toMatch(/checksum/);
  });
  it('refuses files that are not records files, and other versions', async () => {
    expect((await decryptRecords('not json', PW, fast)).ok).toBe(false);
    expect((await decryptRecords('{"format":"other"}', PW, fast)).problems[0]).toMatch(/not a Poe FOS/);
    const env = JSON.parse(await encryptRecords(buildRecordsPayload(DATA()), PW, fast));
    env.version = 9;
    expect((await decryptRecords(JSON.stringify(env), PW, fast)).problems[0]).toMatch(/version 9/);
  });
  it('refuses a short password', async () => {
    expect(checkPassword('short')).toMatch(String(MIN_PASSWORD_LENGTH));
    await expect(encryptRecords(buildRecordsPayload(DATA()), 'short', fast)).rejects.toThrow(/at least/);
  });
  it('uses a fresh salt and nonce each time', async () => {
    const p = buildRecordsPayload(DATA());
    const a = JSON.parse(await encryptRecords(p, PW, fast));
    const b = JSON.parse(await encryptRecords(p, PW, fast));
    expect(a.kdf.salt).not.toBe(b.kdf.salt);
    expect(a.cipher.iv).not.toBe(b.cipher.iv);
    expect(a.ciphertext).not.toBe(b.ciphertext);
  });
});

describe('validation catches a file that does not match its own manifest', () => {
  it('PROVEN-TO-CATCH: a count that disagrees with the records', () => {
    const p = buildRecordsPayload(DATA());
    p.manifest.counts.transactions = 3;
    const v = validatePayload(p);
    expect(v.ok).toBe(false);
    expect(v.problems[0]).toMatch(/transactions/);
  });
  it('a collection listed but missing, and a non-money key smuggled in', () => {
    const p = buildRecordsPayload(DATA());
    delete p.records.debts;
    expect(validatePayload(p).problems.join(' ')).toMatch(/debts/);
    const q = buildRecordsPayload(DATA());
    q.records.prayerRequests = [];
    expect(validatePayload(q).problems.join(' ')).toMatch(/not a money collection/);
  });
  it('a list that is not a list', () => {
    const p = buildRecordsPayload(DATA());
    p.records.accounts = { a: 1 };
    p.manifest.counts.accounts = 1;
    expect(validatePayload(p).problems.join(' ')).toMatch(/should be a list/);
  });
  it('createVerifiedExport reopens its own file before offering it', async () => {
    const out = await createVerifiedExport(DATA(), PW, fast);
    expect(out.verified).toBe(true);
    expect(out.manifest.counts.transactions).toBe(2);
  });
});

describe('restore is a compare, then a pure replacement of money keys only', () => {
  it('describes what the file holds against the device and flags fewer rows', () => {
    const payload = buildRecordsPayload(DATA());
    const device = { ...DATA(), transactions: [...DATA().transactions, { id: 't3' }, { id: 't4' }] };
    const plan = describeRestore(payload, device);
    expect(plan.rows.find((r) => r.key === 'transactions')).toEqual({ key: 'transactions', inFile: 2, onDevice: 4 });
    expect(plan.willRemoveRows).toEqual([{ key: 'transactions', fewerBy: 2 }]);
    expect(plan.willReplace).toEqual(['transactions']);
  });
  it('a file that matches the device replaces nothing', () => {
    const plan = describeRestore(buildRecordsPayload(DATA()), DATA());
    expect(plan.willReplace).toEqual([]);
  });
  it('applyRestore replaces money keys, never touches the rest, and does not mutate its input', () => {
    const payload = buildRecordsPayload(DATA());
    const device = { ...DATA(), transactions: [], prayerRequests: [{ id: 'keep' }] };
    const frozen = JSON.stringify(device);
    const next = applyRestore(device, payload);
    expect(next.transactions).toHaveLength(2);
    expect(next.prayerRequests).toEqual([{ id: 'keep' }]);
    expect(JSON.stringify(device)).toBe(frozen);
  });
});
