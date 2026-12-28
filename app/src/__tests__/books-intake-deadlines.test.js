// The upload never sits on "Keeping 1 file safe, then reading..." forever: a hung household-shelf copy or a
// hung reader ends in a stated outcome, and the file stays on the device. Synthetic data only.
import { describe, it, expect } from 'vitest';
import { memoryStore } from '../lib/books-intake-store.js';
import { intakeFiles } from '../lib/books-intake-pipeline.js';

const CSV = [
  'Details,Posting Date,Description,Amount,Type,Balance,Check or Slip #',
  'DEBIT,12/02/2026,COFFEE SHOP,-4.50,DEBIT_CARD,100.00,',
  'CREDIT,12/03/2026,PAYROLL,250.00,ACH_CREDIT,350.00,',
].join('\n');
const file = () => ({
  name: 'Activity.csv',
  type: 'text/csv',
  size: CSV.length,
  text: async () => CSV,
  arrayBuffer: async () => new TextEncoder().encode(CSV).buffer,
});
const known = { accounts: [], entities: [], transactions: [] };
const never = () => new Promise(() => {});

describe('upload deadlines', () => {
  it('a household-shelf copy that never answers does not stop reading', async () => {
    const store = memoryStore();
    const t0 = Date.now();
    const [d] = await intakeFiles([file()], { store, known, today: '2026-12-28', cloudKeep: never, cloudMs: 30 });
    expect(Date.now() - t0).toBeLessThan(2000);
    expect(d.cloud).toMatchObject({ ok: false, reason: 'timeout' });
    expect(d.read && d.read.rows.length).toBe(2);
    expect((await store.getDoc(d.id)).blob).toBeTruthy(); // the original is kept
  });
  it('a reader that never answers ends in a stated question, with the file kept', async () => {
    const store = memoryStore();
    const [d] = await intakeFiles([file()], { store, known, today: '2026-12-28', reader: never, readMs: 30 });
    expect(d.status).toBe('needs-answer');
    expect(d.readError).toMatch(/too long/);
    expect((await store.getDoc(d.id)).blob).toBeTruthy();
  });
  it('a prompt copy and reader behave as before', async () => {
    const store = memoryStore();
    const [d] = await intakeFiles([file()], { store, known, today: '2026-12-28', cloudKeep: async () => ({ ok: true, storagePath: 'x' }), cloudMs: 1000 });
    expect(d.cloud).toMatchObject({ ok: true });
    expect(d.read.rows).toHaveLength(2);
  });
});
