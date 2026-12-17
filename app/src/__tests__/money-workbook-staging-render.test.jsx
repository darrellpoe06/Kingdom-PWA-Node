// money-workbook-staging-render.test.jsx — the staged workbook screen (DR-1868, DR-1980).
// Synthetic data only. The screen shows the staged summary, the comparison with
// the books on the device and the review queue, and its one write path is gated.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import * as XLSX from 'xlsx';
import MoneyWorkbookStaging from '../components/money/MoneyWorkbookStaging.jsx';
import { readWorkbookSheets, stageWorkbook } from '../lib/money-workbook-staging.js';
import { memoryStagingStore } from '../lib/money-staging-store.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function pkgFixture() {
  const wb = XLSX.utils.book_new();
  const add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
  add('Accounts', [
    ['Account', 'Entity', 'Available balance', 'As of', 'Status', 'Source / note'],
    ['Alpha Checking', 'Personal', 1000, '2026-12-13 06:00', 'Prior-day screenshot', 'x'],
    ['Gamma', 'Excluded', null, null, 'Unknown', 'x'],
  ]);
  add('Actual bank activity', [
    ['Record ID', 'Posting date', 'Account', 'Entity', 'Description', 'Category', 'Signed amount'],
    ['r1', '2026-11-05', 'Alpha Checking', 'Personal', 'Mystery', 'Unclassified – review', -10],
    ['r2', '2026-11-06', 'Alpha Checking', 'Personal', 'Cash App*Someone', 'Cash App – confirm rental / transfer', 50],
  ]);
  return stageWorkbook(readWorkbookSheets(XLSX, wb), { fileName: 'fixture.xlsx', today: '2026-12-14' });
}

let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = null;
  host = null;
});
async function mount(props) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(createElement(MoneyWorkbookStaging, props));
  });
  return host;
}
const data = {
  accounts: [{ id: 'a1', name: 'Alpha Checking' }],
  transactions: [{ id: 't1', accountId: 'a1', date: '2026-11-05', amount: -10, description: 'Mystery' }],
};

describe('the staged import screen', () => {
  it('shows the summary, the comparison and the queue, and says it changes nothing', async () => {
    const el = await mount({ money: { data }, initialPackage: pkgFixture(), store: memoryStagingStore() });
    expect(el.textContent).toContain('Nothing changes until you approve the summary');
    expect(el.querySelector('[data-testid="staging-counts"]').textContent).toContain('Actual bank rows2');
    expect(el.querySelector('[data-testid="staging-violations"]').textContent).toBe('every workbook rule holds');
    expect(el.querySelector('[data-testid="staging-balances"]').textContent).toContain('never counted as household funds');
    expect(el.querySelector('[data-testid="staging-balances"]').textContent).toContain('outdated');
    expect(el.querySelector('[data-testid="staging-reconcile"]').textContent).toMatch(/1 duplicate/);
    const queue = el.querySelector('[data-testid="staging-queue"]').textContent;
    expect(queue).toContain('Unclassified: needs a category');
    expect(queue).toContain('Cash App: not income until matched');
  });
  it('has one write path, and it stays locked until every gate is met and the summary is approved', async () => {
    const el = await mount({ money: { data }, initialPackage: pkgFixture(), store: memoryStagingStore() });
    const btn = el.querySelector('[data-testid="import-apply-btn"]');
    expect(btn.disabled).toBe(true);
    expect(el.querySelector('[data-testid="import-approve"]').disabled).toBe(true);
    const labels = [...el.querySelectorAll('button')].map((b) => b.textContent);
    expect(labels.filter((l) => /import|apply/i.test(l))).toEqual(['Approve and import 0 records']);
    expect(labels).toEqual(expect.arrayContaining(['Save staged copy on this device', 'Remove staged copy']));
  });
  it('shows one summary for approval, says it is not ready to apply, and offers the full review as a download', async () => {
    const el = await mount({ money: { data }, initialPackage: pkgFixture(), store: memoryStagingStore() });
    const box = el.querySelector('[data-testid="staging-approval"]');
    expect(box.textContent).toContain('nothing is applied');
    expect(box.textContent).toMatch(/Transactions \(2 in the workbook\)/);
    expect(el.querySelector('[data-testid="staging-blockers"]').textContent).toMatch(/verified backup/);
    expect(el.querySelector('[data-testid="staging-download-review"]').textContent).toMatch(/Download the full review/);
  });
  it('opens a queue group to show its items with their sheet and row', async () => {
    const el = await mount({ money: { data }, initialPackage: pkgFixture(), store: memoryStagingStore() });
    const btn = [...el.querySelectorAll('[data-testid="staging-queue"] button')].find((b) => /Unclassified/.test(b.textContent));
    await act(async () => {
      btn.click();
    });
    expect(el.querySelector('[data-testid="staging-queue"]').textContent).toContain('Actual bank activity row 2');
  });
  it('save and remove touch only the staging store, and say so', async () => {
    const store = memoryStagingStore();
    const el = await mount({ money: { data }, initialPackage: pkgFixture(), store });
    const click = async (re) => {
      const b = [...el.querySelectorAll('button')].find((x) => re.test(x.textContent));
      await act(async () => {
        b.click();
      });
    };
    await click(/Save staged copy/);
    expect(await store.load()).not.toBeNull();
    expect(el.querySelector('[data-testid="staging-note"]').textContent).toContain('Your books are unchanged');
    await click(/Remove staged copy/);
    expect(await store.load()).toBeNull();
    expect(el.querySelector('[data-testid="staging-summary"]')).toBeNull();
  });
  it('loads a copy saved earlier on this device', async () => {
    const store = memoryStagingStore();
    await store.save(pkgFixture());
    const el = await mount({ money: { data }, store });
    await act(async () => {});
    expect(el.querySelector('[data-testid="staging-summary"]')).not.toBeNull();
  });
});
