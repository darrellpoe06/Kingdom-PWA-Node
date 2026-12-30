// =============================================================================
// MoneyImportApply — the approval step of the staged workbook import (DR-1980)
// =============================================================================
// Inside the existing review screen. Four gates, one summary, one explicit
// approval. It only ADDS actual bank rows (stable ids, so a repeat adds nothing),
// removes every row it added if anything fails, and offers an undo per batch.
// =============================================================================
import React, { useMemo, useState } from 'react';
import { planImport, applyImport, undoImport, IMPORT_SOURCE } from '../../lib/money-workbook-apply.js';
import { planFuture, applyFuture, undoFuture, addedFromData } from '../../lib/money-workbook-plan.js';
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
      const d = JSON.parse(saved.value).data || {};
      const all = [].concat(d.transactions || [], d.accounts || [], d.recurringObligations || []);
      found = all.filter((t) => want.has(t.id)).map((t) => t.id);
      if (found.length === want.size) return found;
    }
    await wait(gap);
  }
  return found;
}

export default function MoneyImportApply({ money, pkg, recon, decisions, coverage, books, today, fileName = null, readBack = readSavedIds }) {
  const data = useMemo(() => (money && money.data) || {}, [money]);
  const [approved, setApproved] = useState(false);
  const [small, setSmall] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const plan = useMemo(
    () => (recon && books.canCompare ? planImport(pkg, recon, decisions, data, { today, limit: small ? 1 : null }) : null),
    [pkg, recon, books.canCompare, decisions, data, today, small]
  );
  const future = useMemo(() => (recon && books.canCompare ? planFuture(pkg, data, decisions, { today, limit: small ? 1 : null }) : null), [pkg, recon, books.canCompare, data, decisions, today, small]);
  const writers = money && money.commitImportedRows && money.deleteTransaction && money.setData && money.addAccounts && money.deleteAccount;
  const gates = [
    [books.canCompare, 'Your saved records are loaded and real'],
    [!!coverage && coverage.readyToApply, 'A verified encrypted copy matches the records on screen, and you are signed in to the synced records'],
    [!!plan && (plan.ready || (future && future.count > 0)), 'There is at least one record that can be added safely'],
    [!!writers, 'This screen can save to your records'],
  ];
  const open = gates.every((g) => g[0]);
  const batches = useMemo(() => {
    const by = {};
    for (const t of data.transactions || []) if (t && t.source === IMPORT_SOURCE && t.importBatch) (by[t.importBatch] || (by[t.importBatch] = [])).push(t.id);
    for (const l of [data.recurringObligations || [], data.accounts || []]) for (const t of l) if (t && t.source === IMPORT_SOURCE && t.importBatch && !by[t.importBatch]) by[t.importBatch] = [];
    return Object.entries(by);
  }, [data.transactions, data.accounts, data.recurringObligations]);

  const apply = async () => {
    setBusy(true);
    setResult(null);
    const batch = `wbimp-${today}-${Date.now().toString(36)}`;
    const w = { setData: money.setData, addAccounts: money.addAccounts, deleteAccount: money.deleteAccount };
    const tx = await applyImport(plan, {
      commit: (rows) => money.commitImportedRows(rows),
      remove: (ids) => money.deleteTransaction(ids),
      readBack: (ids) => readBack(ids),
      today,
      batch,
      fileName: fileName || pkg.fileName || null,
    });
    if (!tx.ok) {
      setResult(tx);
      setApproved(false);
      setBusy(false);
      return;
    }
    let fut = { ok: true, added: null };
    if (future && future.count) {
      fut = await applyFuture(future, w, { batch });
      if (fut.ok) {
        const ids = [].concat(fut.added.accounts, fut.added.obligations);
        try {
          const seen = new Set(await readBack(ids));
          if (ids.some((i) => !seen.has(i))) throw new Error('some records were not in the saved copy');
        } catch (e) {
          await undoFuture({ added: fut.added, batch }, w);
          fut = { ok: false, error: `${(e && e.message) || 'The saved copy could not be read back'}. The plan records were removed.` };
        }
      }
      if (!fut.ok) {
        if (tx.ids.length) await undoImport(tx.ids, { remove: (x) => money.deleteTransaction(x) });
        setResult({ ok: false, error: `${fut.error} The bank rows of this batch were removed too. Nothing changed.` });
        setApproved(false);
        setBusy(false);
        return;
      }
    }
    setResult({ ...tx, plan: fut.added ? { accounts: fut.added.accounts.length, bills: fut.added.obligations.length, schedules: fut.added.schedules.length, rentals: (fut.added.rentals || []).length } : null });
    setApproved(false);
    setBusy(false);
  };
  const undo = async (ids, batch) => {
    setBusy(true);
    await undoFuture(addedFromData(data, batch), { setData: money.setData, deleteAccount: money.deleteAccount });
    const out = ids.length ? await undoImport(ids, { remove: (x) => money.deleteTransaction(x) }) : { ok: true, removed: 0 };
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
          {future && (
            <div data-testid="import-future" className="space-y-1">
              <p>
                <strong>Future money from the workbook:</strong> {future.schedules.length} pay schedule(s), {future.bills.length} recurring bill(s),{' '}
                {future.debts.length} debt(s), {(future.rentals || []).length} rental(s) to add. Bills, debts and rentals are marked provisional or unverified until you confirm them; nothing existing is changed.
              </p>
              <ul className="list-disc pl-4">
                {future.schedules.map((x) => (
                  <li key={x.salaryId}>
                    Pay dates for {x.label}: {x.frequency === 'semimonthly' ? 'twice a month' : 'monthly'}, next {x.nextDate}
                    {x.note ? `. ${x.note}` : ''}
                  </li>
                ))}
              </ul>
              {future.held.length > 0 && (
                <ul data-testid="import-future-held" className="list-disc pl-4 text-[#5A5751]">
                  {future.held.map((h) => (
                    <li key={h.what}>
                      Held: {h.what}: {h.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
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
          checked={small}
          disabled={busy}
          onChange={(e) => {
            setSmall(e.target.checked);
            setApproved(false);
          }}
          data-testid="import-small"
          className="mt-1 h-5 w-5"
        />
        <span>Small test batch only: the newest bank row, one bill, one pay schedule, one debt. Everything else stays held.</span>
      </label>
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
        {busy ? 'Working…' : `Approve and import ${(plan ? plan.additions : 0) + (future ? future.count : 0)} records`}
      </button>
      {result && (
        <p role={result.ok ? 'status' : 'alert'} data-testid="import-result" className={`text-[0.8125rem] ${result.ok ? 'text-[#5A6E3D]' : 'text-[#991B1B]'}`}>
          {result.ok
            ? result.undone != null
              ? `Undone: ${result.undone} row(s) removed.`
              : result.added || result.plan
                ? `Imported ${result.added} bank rows${result.plan ? `, ${result.plan.schedules} pay schedule(s), ${result.plan.bills} bill(s), ${result.plan.accounts} debt(s) and ${result.plan.rentals || 0} rental(s)` : ''} and confirmed them in the saved copy${result.offline ? ' (this device only: not signed in to sync)' : ''}. Balances, bills, Safe to Spend and the day-by-day plan now read them.`
                : result.note
            : result.error}
        </p>
      )}
      {batches.length > 0 && (
        <ul data-testid="import-batches" className="text-[0.75rem] space-y-1">
          {batches.map(([b, ids]) => (
            <li key={b} className="flex items-center gap-2">
              <span className="flex-1">
                Import {b}: {ids.length} bank rows
              </span>
              <button type="button" className={BTN} disabled={busy} onClick={() => undo(ids, b)}>
                Undo this import
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
