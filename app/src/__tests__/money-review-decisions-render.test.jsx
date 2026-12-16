// The review answers screen: records-loaded gate, accessible controls, save (synthetic data only).
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import * as XLSX from 'xlsx';
import MoneyWorkbookStaging from '../components/money/MoneyWorkbookStaging.jsx';
import { readWorkbookSheets, stageWorkbook } from '../lib/money-workbook-staging.js';
import { memoryStagingStore } from '../lib/money-staging-store.js';
import { memoryDecisionStore } from '../lib/money-review-decisions.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function pkgFixture() {
  const wb = XLSX.utils.book_new();
  const add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
  add('Accounts', [
    ['Account', 'Entity', 'Available balance', 'As of', 'Status', 'Source / note'],
    ['Alpha Checking', 'Personal', 1000, '2026-12-13 06:00', 'Prior-day screenshot', 'x'],
  ]);
  add('Actual bank activity', [
    ['Record ID', 'Posting date', 'Account', 'Entity', 'Description', 'Category', 'Signed amount'],
    ['r1', '2026-11-05', 'Alpha Checking', 'Personal', 'Mystery', 'Unclassified – review', -10],
    ['r2', '2026-11-08', 'Alpha Checking', 'Personal', 'Coffee shop', 'Food', -4.5],
  ]);
  add('Needs Review', [
    ['Topic', 'Issue', 'Status'],
    ['Rent', 'Unit count differs', 'Open'],
  ]);
  return stageWorkbook(readWorkbookSheets(XLSX, wb), { fileName: 'fixture.xlsx', today: '2026-12-14' });
}

let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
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
const change = (el, value) =>
  act(async () => {
    const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLTextAreaElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const click = (el) => act(async () => el.click());

describe('review answers', () => {
  it('withholds the comparison when the saved records are empty or not loaded', async () => {
    for (const money of [
      { data: {} },
      {
        data: { accounts: [{ id: 'a1', name: 'Alpha Checking' }], transactions: [{ id: 't', date: '2026-11-05', accountId: 'a1', amount: 1 }] },
        booksLoaded: false,
      },
    ]) {
      const el = await mount({ money, initialPackage: pkgFixture(), store: memoryStagingStore(), decisionStore: memoryDecisionStore() });
      expect(el.querySelector('[data-testid="staging-no-compare"]').textContent).toMatch(/withheld/);
      expect(el.querySelector('[data-testid="staging-reconcile"]')).toBeNull();
      expect(el.querySelector('[data-testid="books-readiness"]').getAttribute('role')).toBe('alert');
      expect(el.querySelector('[data-testid="staging-approval"]').textContent).toMatch(/nothing can be called new or duplicate/);
      act(() => root.unmount());
      host.remove();
      root = host = null;
    }
  });

  it('confirms an account, answers a blocking item, saves on the device, and applies nothing', async () => {
    const decisionStore = memoryDecisionStore();
    const data = {
      accounts: [
        { id: 'a1', name: 'Alpha Checking', last4: '1111' },
        { id: 'a2', name: 'Other' },
      ],
      transactions: [{ id: 't1', accountId: 'a1', date: '2026-11-05', amount: -10, description: 'Mystery' }],
    };
    const before = JSON.stringify(data);
    const el = await mount({ money: { data, booksLoaded: true }, initialPackage: pkgFixture(), store: memoryStagingStore(), decisionStore });
    expect(el.querySelector('[data-testid="books-readiness"]').getAttribute('role')).toBe('status');
    const card = el.querySelector('[data-testid="review-decisions"]');
    expect(card.querySelectorAll('fieldset legend').length).toBeGreaterThanOrEqual(2);
    expect(card.querySelector('[data-testid="decision-progress"]').textContent).toMatch(/still need an answer/);
    // every control has an accessible name
    for (const c of card.querySelectorAll('select, textarea, input[type="radio"]')) {
      const named = c.closest('label') || (c.id && card.querySelector(`label[for="${c.id}"]`));
      expect(named, c.outerHTML).toBeTruthy();
    }
    const select = card.querySelector('select');
    await change(select, 'a1');
    const radio = card.querySelector('input[type="radio"][value="correct"]');
    await click(radio);
    expect(card.textContent).toContain('Write the correction so this answer counts.');
    await change(card.querySelector('textarea'), '10 units, confirmed');
    expect(card.textContent).not.toContain('Write the correction so this answer counts.');
    await click(card.querySelector('[data-testid="decisions-save"]'));
    expect(card.querySelector('[data-testid="decisions-status"]').textContent).toMatch(/Saved on this device/);
    const saved = await decisionStore.load();
    expect(saved.accountMap['Alpha Checking']).toBe('a1');
    expect(Object.values(saved.answers).some((a) => a.choice === 'correct' && a.note === '10 units, confirmed')).toBe(true);
    expect(el.querySelector('[data-testid="backup-coverage"]').textContent).toMatch(/not ready to apply/);
    expect(el.querySelector('[data-testid="backup-coverage"]').textContent).toMatch(/NAS database/);
    expect(JSON.stringify(data)).toBe(before);
  });
});
