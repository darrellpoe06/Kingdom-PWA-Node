// "What came in and what went out": the upload card shows every row's money in / money out, the bank's running
// balance only where supplied, transfers apart, and totals, read only. Synthetic data only.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { summarizeActivity, isBankTransfer } from '../lib/books-activity-summary.js';
import BooksUpload from '../components/BooksUpload.jsx';

vi.mock('../lib/books-intake-cloud.js', () => ({ keepOriginalInCloud: async () => ({ ok: false, reason: 'test' }) }));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Newest first, like the bank. The two newest rows carry no balance.
const HEADER = ['Details', 'Posting Date', 'Description', 'Amount', 'Type', 'Balance', 'Check or Slip #'];
const ROWS = [
  ['DEBIT', '12/28/2026', 'COFFEE SHOP', '-10.00', 'DEBIT_CARD', '', ''],
  ['CREDIT', '12/27/2026', 'Zelle payment from A Person', '50.00', 'PARTNERFI_TO_CHASE', '', ''],
  ['DEBIT', '12/24/2026', 'ONLINE TRANSFER TO SAVINGS ...1111 TRANSACTION#: 5', '-25.00', 'ACCT_XFER', '1000.00', ''],
  ['CREDIT', '12/23/2026', 'REMOTE ONLINE DEPOSIT # 1', '300.00', 'DSLIP', '1025.00', ''],
  ['DEBIT', '12/22/2026', 'GROCER', '-75.00', 'DEBIT_CARD', '725.00', ''],
  ['CREDIT', '12/21/2026', 'Online Transfer from CHK ...2222 transaction#: 9', '800.00', 'ACCT_XFER', '800.00', ''],
];
const TSV = [HEADER, ...ROWS].map((r) => r.join('\t')).join('\n');
const file = () => ({
  name: 'Bank_Activity.tsv',
  type: 'text/tab-separated-values',
  size: TSV.length,
  text: async () => TSV,
  arrayBuffer: async () => new TextEncoder().encode(TSV).buffer,
});
const items = () =>
  ROWS.map((r) => ({
    date: `${r[1].slice(6)}-${r[1].slice(0, 2)}-${r[1].slice(3, 5)}`,
    description: r[2],
    amount: Number(r[3]),
    ...(r[5] === '' ? {} : { balance: Number(r[5]) }),
  }));

describe('summarizeActivity', () => {
  it('splits in, out and net, keeps transfers apart, and the parts add up to the whole', () => {
    const a = summarizeActivity(items());
    expect(a.total).toEqual({ rows: 6, moneyIn: 1150, moneyOut: 110, net: 1040 });
    expect(a.transfers).toEqual({ rows: 2, moneyIn: 800, moneyOut: 25, net: 775 });
    expect(a.regular).toEqual({ rows: 4, moneyIn: 350, moneyOut: 85, net: 265 });
    expect(a.regular.net + a.transfers.net).toBe(a.total.net);
    expect(a.from).toBe('2026-12-21');
    expect(a.to).toBe('2026-12-28');
  });
  it("only the bank's online transfer wording is a transfer; Zelle, PayPal and deposits are not guessed", () => {
    expect(isBankTransfer('ONLINE TRANSFER TO GMR ...3200')).toBe(true);
    expect(isBankTransfer('Online Transfer from CHK ...3322')).toBe(true);
    for (const d of ['Zelle payment from A Person', 'PAYPAL TRANSFER PPD ID: X', 'REAL TIME TRANSFER RECD FROM ABA', 'REMOTE ONLINE DEPOSIT # 1'])
      expect(isBankTransfer(d)).toBe(false);
  });
  it('blank balances stay unknown; the last supplied balance keeps its own date, not today', () => {
    const a = summarizeActivity(items());
    expect(a.blankBalances).toBe(2);
    expect(a.lastBalance).toEqual({ balance: 1000, day: '2026-12-24' });
    expect(a.afterLastBalance).toEqual({ rows: 2, net: 40 });
    expect(a.rows.filter((r) => r.balance == null).map((r) => r.date)).toEqual(['2026-12-28', '2026-12-27']);
  });
  it('reads an oldest-first file the same way', () => {
    const a = summarizeActivity(items().reverse());
    expect(a.lastBalance).toEqual({ balance: 1000, day: '2026-12-24' });
    expect(a.total).toEqual({ rows: 6, moneyIn: 1150, moneyOut: 110, net: 1040 });
  });
});

describe('the card shows it, and saves nothing', () => {
  let root = null;
  let host = null;
  afterEach(() => {
    if (root) act(() => root.unmount());
    if (host) host.remove();
    root = null;
    host = null;
  });
  async function until(fn, ms = 8000) {
    const t0 = Date.now();
    for (;;) {
      const v = fn();
      if (v) return v;
      if (Date.now() - t0 > ms) throw new Error('timed out waiting');
      await act(async () => {
        await new Promise((r) => setTimeout(r, 25));
      });
    }
  }
  it('an uploaded download shows totals, every row, "not supplied" balances and a dated last balance', { timeout: 30000 }, async () => {
    const written = [];
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() =>
      root.render(
        createElement(BooksUpload, {
          hint: 'overview',
          data: {
            accounts: [{ id: 'a-1234', name: 'Checking 1234', fragment: '1234', type: 'checking', entityId: 'e1', balance: 0 }],
            entities: [{ id: 'e1', name: 'Personal', type: 'personal' }],
            transactions: [],
          },
          debts: [],
          commitImportedRows: async (rows) => {
            written.push(...rows);
            return { saved: rows.length };
          },
          addAccount: () => {},
          updateAccount: () => {},
          onClose: () => {},
        })
      )
    );
    const input = await until(() => document.querySelector('[data-testid="books-upload-input"]'));
    await act(async () => {
      Object.defineProperty(input, 'files', { configurable: true, value: [file()] });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const view = await until(() => document.querySelector('[data-testid="intake-activity"]'));
    const totals = document.querySelector('[data-testid="intake-activity-totals"]').textContent;
    expect(totals).toContain('$1,150.00');
    expect(totals).toContain('$110.00');
    expect(totals).toContain('+$1,040.00');
    expect(document.querySelectorAll('[data-testid="activity-row"]')).toHaveLength(6);
    expect(view.textContent).toContain('not supplied');
    expect(document.querySelector('[data-testid="intake-activity-balance"]').textContent).toMatch(
      /\$1,000\.00 after the transactions posted on 2026-12-24\. That is not today's available balance/
    );
    expect(written).toEqual([]);
  });
});
