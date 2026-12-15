// money-records-backup-render.test.jsx — the encrypted device copy and its checked restore (DR-1883).
// Synthetic data only. Real Web Crypto (Node's), few PBKDF2 rounds so it runs fast.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { webcrypto } from 'node:crypto';
import MoneyRecordsBackup from '../components/money/MoneyRecordsBackup.jsx';
import { memoryUndoStore } from '../lib/money-undo-store.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PW = 'correct horse battery';

const DATA = () => ({
  accounts: [{ id: 'a1', name: 'Test Checking' }],
  transactions: [
    { id: 't1', description: 'Synthetic payee', amount: -5 },
    { id: 't2', description: 'Other', amount: 9 },
  ],
  prayerRequests: [{ id: 'p1' }],
});

let root;
let host;
afterEach(() => {
  if (root) act(() => root.unmount());
  if (host) host.remove();
  root = null;
  host = null;
  vi.restoreAllMocks();
});

function mount(state) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const money = {
    data: state.data,
    setData: (fn) => {
      state.data = typeof fn === 'function' ? fn(state.data) : fn;
      state.writes += 1;
      act(() => root.render(el()));
    },
  };
  const undoStore = memoryUndoStore();
  const el = () => createElement(MoneyRecordsBackup, { money: { ...money, data: state.data }, undoStore, cryptoImpl: webcrypto, iterations: 1000 });
  act(() => root.render(el()));
  return { undoStore };
}

const q = (id) => host.querySelector(`[data-testid="${id}"]`);
function type(el, value) {
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  act(() => {
    set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
const click = (el) =>
  act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
const blobText = (b) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsText(b);
  });
const settle = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 30));
  });

function captureDownload() {
  let blob = null;
  URL.createObjectURL = (b) => {
    blob = b;
    return 'blob:test';
  };
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  return () => blob;
}

describe('the card says what it is', () => {
  it('states it is not a database backup and lists includes and excludes', () => {
    mount({ data: DATA(), writes: 0 });
    expect(host.textContent).toMatch(/not a complete database backup/i);
    expect(q('records-includes').textContent).toMatch(/Accounts, transactions/);
    expect(q('records-excludes').textContent).toMatch(/NAS database/);
    expect(q('records-excludes').textContent).toMatch(/cannot be recovered/);
    expect(host.textContent).toMatch(/Found on this device right now: accounts, transactions/);
  });
});

describe('download', () => {
  it('refuses a short or mismatched password and writes nothing', async () => {
    const state = { data: DATA(), writes: 0 };
    mount(state);
    type(q('records-password'), 'short');
    type(q('records-password-again'), 'short');
    await click(q('records-download'));
    expect(q('records-error').textContent).toMatch(/at least 10/);
    type(q('records-password'), PW);
    type(q('records-password-again'), PW + 'x');
    await click(q('records-download'));
    expect(q('records-error').textContent).toMatch(/do not match/);
    expect(state.writes).toBe(0);
  });
  it('makes a file that reopens, reports its counts, and changes no record', async () => {
    const state = { data: DATA(), writes: 0 };
    mount(state);
    const getBlob = captureDownload();
    type(q('records-password'), PW);
    type(q('records-password-again'), PW);
    await click(q('records-download'));
    await settle();
    expect(q('records-made').textContent).toMatch(/Saved and checked/);
    expect(q('records-made').textContent).toMatch(/transactions 2/);
    const text = await blobText(getBlob());
    expect(text).not.toMatch(/Synthetic payee|Test Checking/);
    expect(state.writes).toBe(0);
  });
});

describe('restore', () => {
  async function makeFile(data) {
    const state = { data, writes: 0 };
    mount(state);
    const getBlob = captureDownload();
    type(q('records-password'), PW);
    type(q('records-password-again'), PW);
    await click(q('records-download'));
    await settle();
    const text = await blobText(getBlob());
    act(() => root.unmount());
    host.remove();
    return text;
  }
  async function pick(text) {
    const input = q('records-file');
    const file = new File([text], 'records.json', { type: 'application/json' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    await act(async () => {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await settle();
  }

  it('checks first, restores only after confirmation, leaves non-money data alone, and can undo', async () => {
    const text = await makeFile(DATA());
    const state = { data: { ...DATA(), transactions: [], prayerRequests: [{ id: 'keep' }] }, writes: 0 };
    const { undoStore } = mount(state);
    await pick(text);
    type(q('records-restore-password'), PW);
    await click(q('records-check'));
    await settle();
    expect(q('records-checked').textContent).toMatch(/The file is intact/);
    expect(q('records-checked').textContent).toMatch(/Would replace: transactions/);
    expect(state.writes).toBe(0);
    expect(q('records-restore').disabled).toBe(true);
    await click(q('records-sure'));
    await click(q('records-restore'));
    await settle();
    expect(state.writes).toBe(1);
    expect(state.data.transactions).toHaveLength(2);
    expect(state.data.prayerRequests).toEqual([{ id: 'keep' }]);
    expect((await undoStore.load()).records.transactions).toEqual([]);
    await click(q('records-undo'));
    await settle();
    expect(state.data.transactions).toEqual([]);
    expect(state.data.prayerRequests).toEqual([{ id: 'keep' }]);
  });
  it('a wrong password reads and changes nothing', async () => {
    const text = await makeFile(DATA());
    const state = { data: DATA(), writes: 0 };
    mount(state);
    await pick(text);
    type(q('records-restore-password'), 'not the password!!');
    await click(q('records-check'));
    await settle();
    expect(q('records-restore-error').textContent).toMatch(/Wrong password/);
    expect(q('records-checked')).toBeNull();
    expect(state.writes).toBe(0);
  });
  it('warns when the restore would leave fewer rows than the device has', async () => {
    const text = await makeFile(DATA());
    const state = { data: { ...DATA(), transactions: [...DATA().transactions, { id: 't3' }] }, writes: 0 };
    mount(state);
    await pick(text);
    type(q('records-restore-password'), PW);
    await click(q('records-check'));
    await settle();
    expect(q('records-fewer').textContent).toMatch(/transactions by 1/);
  });
});
