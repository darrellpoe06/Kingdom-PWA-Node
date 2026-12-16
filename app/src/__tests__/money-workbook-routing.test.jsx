// money-workbook-routing.test.jsx — a multi-sheet workbook chosen in the Upload panel goes to the
// review-only screen, never the one-account reader. Synthetic data only; no book is written.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import * as XLSX from 'xlsx';
import BooksUpload from '../components/BooksUpload.jsx';
import MoneyWorkbookStaging from '../components/money/MoneyWorkbookStaging.jsx';
import MoneyLayout from '../components/money/MoneyChrome.jsx';
import { holdWorkbook, takeWorkbook } from '../lib/money-workbook-handoff.js';
import { memoryStagingStore } from '../lib/money-staging-store.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function workbook(name = 'consolidated.xlsx') {
  const wb = XLSX.utils.book_new();
  const add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), n);
  add('Accounts', [
    ['Account', 'Entity', 'Available balance', 'As of', 'Status', 'Source / note'],
    ['Alpha Checking', 'Personal', 1000, '2026-12-13 06:00', 'Prior-day screenshot', 'x'],
  ]);
  add('Actual bank activity', [
    ['Record ID', 'Posting date', 'Account', 'Entity', 'Description', 'Category', 'Signed amount'],
    ['r1', '2026-11-05', 'Alpha Checking', 'Personal', 'Mystery', 'Unclassified – review', -10],
  ]);
  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  return new File([buf], name);
}

let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = null;
  takeWorkbook();
});
async function mount(el) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(el);
  });
  return host;
}
const settle = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 60));
  });

describe('multi-sheet workbook routing', () => {
  it('the Upload panel keeps nothing, asks no account question, and offers the review', async () => {
    const onClose = vi.fn();
    await mount(createElement(BooksUpload, { demo: true, data: {}, debts: [], onClose }));
    const el = document.body;
    const input = el.querySelector('[data-testid="books-upload-input"]');
    Object.defineProperty(input, 'files', { value: [workbook()], configurable: true });
    await act(async () => {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await settle();
    const note = el.querySelector('[data-testid="upload-workbook-notice"]');
    expect(note.textContent).toContain('2 sheets');
    expect(note.textContent).toContain('Nothing was added to your books');
    expect(el.textContent).toContain('Nothing uploaded yet.');
    expect(el.textContent).not.toMatch(/which account/i);
    let section = null;
    window.addEventListener(
      'poetech:money-open-section',
      (e) => {
        section = e.detail;
      },
      { once: true }
    );
    await act(async () => {
      el.querySelector('[data-testid="upload-workbook-open-review"]').click();
    });
    expect(section).toBe('settings');
    expect(onClose).toHaveBeenCalled();
  });

  it('the review screen stages the handed workbook on arrival, with its account and entity, and writes nothing', async () => {
    holdWorkbook(workbook());
    const store = memoryStagingStore();
    const el = await mount(createElement(MoneyWorkbookStaging, { money: { data: {} }, store, loadXlsx: async () => XLSX }));
    await settle();
    expect(el.querySelector('[data-testid="staging-counts"]').textContent).toContain('Actual bank rows1');
    expect(el.textContent).toContain('Staged on screen only. Nothing was saved or changed.');
    expect(takeWorkbook()).toBeNull();
  });

  it('the Money layout opens the named section when asked', async () => {
    const setBooksView = vi.fn();
    await mount(createElement(MoneyLayout, { booksView: 'overview', setBooksView }, createElement('div')));
    await act(async () => {
      window.dispatchEvent(new CustomEvent('poetech:money-open-section', { detail: 'settings' }));
    });
    expect(setBooksView).toHaveBeenCalledWith('settings');
    await act(async () => {
      window.dispatchEvent(new CustomEvent('poetech:money-open-section', { detail: 'nonsense' }));
    });
    expect(setBooksView).toHaveBeenCalledTimes(1);
  });
});
