// =============================================================================
// MoneyImportApply — the approval step of the staged workbook import (DR-1980)
// =============================================================================
// Inside the existing review screen. Four gates, one summary, one explicit
// approval. It only ADDS actual bank rows (stable ids, so a repeat adds nothing),
// removes every row it added if anything fails, and offers an undo per batch.
// =============================================================================
import React, { useMemo, useState } from 'react';
import { planImport, applyImport, undoImport, IMPORT_SOURCE } from '../../lib/money-workbook-apply.js';
import { previewStorageKey } from '../../lib/access-gate.js';
import { fmt } from '../../lib/format.js';

const BTN =
  'min-h-[44px] px-3 rounded-lg border border-[#C9C3B6] text-[0.8125rem] text-[#1A1815] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E3D] disabled:opacity-50';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Read the saved device copy back and return which of `ids` it holds. Polls, because the save follows the state change. */
export async function readSavedIds(ids, { storage = typeof window !== 'undefined' ? window.storage : null, key = null, tries = 20, gap = 300 } = {}) {
  if (!storage) throw new Error('no device storage');
  const k = key || previewStorageKey(window.location.hostname);
  const want = new Set(ids);
  let found = [];
  for (let i = 0; i < tries; i++) {
    const saved = await storage.get(k);
    if (saved && saved.value) {
      const txns = (JSON.parse(saved.value).data || {}).transactions || [];
      found = txns.filter((t) => want.has(t.id)).map((t) => t.id);
      if (found.length === want.size) return found;
    }
    await wait(gap);
  }
  return found;
}

export default function MoneyImportApply({ money, pkg, recon, decisions, coverage, books, today, fileName = null, readBack = readSavedIds }) {
  const data = useMemo(() => (money && money.data) || {}, [money]);
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const plan = useMemo(
    () => (recon && books.canCompare ? planImport(pkg, recon, decisions, data, { today }) : null),
    [pkg, recon, books.canCompare, decisions, data, today]
  );
  const writers = money && money.commitImportedRows && money.deleteTransaction;
  const gates = [
    [books.canCompare, 'Your saved records are loaded and real'],
    [!!coverage && coverage.readyToApply, 'A verified encrypted copy matches the records on screen, and you are signed in to the synced records'],
    [!!plan && plan.ready, 'There is at least one row that can be added safely'],
    [!!writers, 'This screen can save to your records'],
  ];
  const open = gates.every((g) => g[0]);
  const batches = useMemo(() => {
    const by = {};
    for (const t of data.transactions || []) if (t && t.source === IMPORT_SOURCE && t.importBatch) (by[t.importBatch] || (by[t.importBatch] = [])).push(t.id);
    return Object.entries(by);
  }, [data.transactions]);

  const apply = async () => {
    setBusy(true);
    setResult(null);
    const batch = `wbimp-${today}-${Date.now().toString(36)}`;
    const out = await applyImport(plan, {
      commit: (rows) => money.commitImportedRows(rows),
      remove: (ids) => money.deleteTransaction(ids),
      readBack: (ids) => readBack(ids),
      today,
      batch,
      fileName: fileName || pkg.fileName || null,
    });
    setResult(out);
    setApproved(false);
    setBusy(false);
  };
  const undo = async (ids) => {
    setBusy(true);
    const out = await undoImport(ids, { remove: (x) => money.deleteTransaction(x) });
    setResult(out.ok ? { ok: true, undone: out.removed } : { ok: false, error: `The undo failed (${out.error}). Nothing else changed.` });
    setBusy(false);
  };
  if (!plan && !batches.length) {
    return (
      <section data-testid="import-apply" className="rounded-xl border border-[#E8E4DC] p-3 text-[0.75rem] text-[#5A5751]">
        Applying is unavailable until the comparison with your saved records can run.
      </section>
    );
  }
  const heldBy = {};
  for (const h of (plan && plan.held) || []) heldBy[h.reason] = (heldBy[h.reason] || 0) + 1;
  return (
    <section data-testid="import-apply" aria-labelledby="import-apply-h" className="rounded-xl border border-[#E8E4DC] p-3 space-y-3">
      <h4 id="import-apply-h" className="text-[0.8125rem] font-semibold text-[#1A1815]">
        Import the approved bank rows
      </h4>
      <ul data-testid="import-gates" className="text-[0.75rem] space-y-0.5">
        {gates.map(([ok, label]) => (
          <li key={label} className={ok ? 'text-[#5A6E3D]' : 'text-[#991B1B]'}>
            {ok ? 'Met' : 'Not met'}: {label}
          </li>
        ))}
      </ul>
      {plan && (
        <div data-testid="import-summary" className="text-[0.75rem] text-[#1A1815] space-y-1">
          <p>
            <strong>{plan.additions}</strong> to add · <strong>{plan.updates}</strong> to update (this import never edits a record) ·{' '}
            <strong>{plan.skippedDuplicates.length}</strong> skipped as duplicates · <strong>{plan.heldCount}</strong> held back ·{' '}
            <strong>{plan.unresolvedItems}</strong> blocking workbook items still unanswered.
          </p>
          {plan.effect.length > 0 && (
            <ul data-testid="import-effect" className="list-disc pl-4">
              {plan.effect.map((e) => (
                <li key={e.accountId}>
                  {e.name}: {e.rows} row(s); balance {fmt(e.before)} to {fmt(e.after)} (
                  {e.change === 0 ? 'no change' : `${e.change > 0 ? '+' : ''}${fmt(e.change)}`})
                </li>
              ))}
            </ul>
          )}
          {plan.heldCount > 0 && (
            <ul data-testid="import-held" className="list-disc pl-4 text-[#5A5751]">
              {Object.entries(heldBy).map(([r, n]) => (
                <li key={r}>
                  {n} held: {r}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[#5A5751]" data-testid="import-staged-left">
            Stay staged, not imported: {plan.stagedNotImported.projected} projected, {plan.stagedNotImported.deferred} deferred, {plan.stagedNotImported.rent}{' '}
            rent rows, {plan.stagedNotImported.goals} goals, {plan.stagedNotImported.pending} pending (already inside your balances),{' '}
            {plan.stagedNotImported.debts} debts, {plan.stagedNotImported.balanceSnapshots} balance snapshots.
          </p>
        </div>
      )}
      <label className="flex items-start gap-2 text-[0.8125rem] text-[#1A1815] min-h-[44px]">
        <input
          type="checkbox"
          checked={approved}
          disabled={!open || busy}
          onChange={(e) => setApproved(e.target.checked)}
          data-testid="import-approve"
          className="mt-1 h-5 w-5"
        />
        <span>I have read this summary and approve adding these rows to my financial records.</span>
      </label>
      <button type="button" className={BTN} disabled={!open || !approved || busy} onClick={apply} data-testid="import-apply-btn">
        {busy ? 'Working…' : `Approve and import ${plan ? plan.additions : 0} records`}
      </button>
      {result && (
        <p role={result.ok ? 'status' : 'alert'} data-testid="import-result" className={`text-[0.8125rem] ${result.ok ? 'text-[#5A6E3D]' : 'text-[#991B1B]'}`}>
          {result.ok
            ? result.undone != null
              ? `Undone: ${result.undone} row(s) removed.`
              : result.added
                ? `Imported ${result.added} records and confirmed them in the saved copy${result.offline ? ' (this device only: not signed in to sync)' : ''}. Balances, bills, Safe to Spend and the day-by-day plan now read them.`
                : result.note
            : result.error}
        </p>
      )}
      {batches.length > 0 && (
        <ul data-testid="import-batches" className="text-[0.75rem] space-y-1">
          {batches.map(([b, ids]) => (
            <li key={b} className="flex items-center gap-2">
              <span className="flex-1">
                Import {b}: {ids.length} rows
              </span>
              <button type="button" className={BTN} disabled={busy} onClick={() => undo(ids)}>
                Undo this import
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
