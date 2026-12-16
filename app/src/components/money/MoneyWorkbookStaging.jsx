// =============================================================================
// MoneyWorkbookStaging — Money → Settings: the staged workbook DRY RUN (DR-1868)
// =============================================================================
// Reads a consolidated Money workbook (.xlsx) on this device, stages it, and
// shows what it holds, what it matches in the books already here, and what
// needs a decision. Reading and comparing write nothing. The one
// write path is the approval step (MoneyImportApply, DR-1980): add-only, gated
// on a verified copy, one summary, explicit approval, rollback on failure.
// =============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { readWorkbookSheets, stageWorkbook, reconcileWithExisting, summarizeStaged } from '../../lib/money-workbook-staging.js';
import { idbStagingStore } from '../../lib/money-staging-store.js';
import { buildApprovalSummary, approvalLines, buildReviewReport } from '../../lib/money-review-report.js';
import MoneyReviewDecisions from './MoneyReviewDecisions.jsx';
import MoneyImportApply from './MoneyImportApply.jsx';
import {
  assessBooks,
  buildDecisionItems,
  decisionStatus,
  backupCoverage,
  emptyDecisions,
  idbDecisionStore,
  getVerifiedExport,
} from '../../lib/money-review-decisions.js';
import { takeWorkbook, readBuffer } from '../../lib/money-workbook-handoff.js';
import { isoDay } from '../../lib/money-dates.js';
import { fmt } from '../../lib/format.js';

const CARD = 'rounded-lg border border-[#E8E4DC] bg-white p-4';
const BTN =
  'min-h-[36px] px-3 rounded-lg border border-[#C9C3B6] text-[0.8125rem] text-[#1A1815] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E3D]';
const KIND_LABEL = {
  'workbook-review': "From the workbook's own Needs Review",
  classification: 'Unclassified: needs a category',
  'cash-app': 'Cash App: not income until matched',
  'transfer-unpaired': 'Transfer with no matching row',
  'match-obligation': 'May be a bill payment: match first',
  'entity-differs': 'Paid from one entity, belongs to another',
  'entity-unverified': 'Which entity owes this?',
  'balance-outdated': 'Balance is not from today',
  'balance-unknown': 'No balance on file',
  'pending-unconfirmed': 'Pending: already in the balance?',
  'unknown-tenant': 'Tenant not named',
  provisional: 'Provisional or unconfirmed',
  'probable-duplicate': 'Probably already in your books',
  'account-unmapped': 'Which of your accounts is this?',
  repeat: 'Identical rows kept',
  'bad-field': 'A date or amount could not be read',
  'duplicate-record-id': 'Record ID used twice',
  'missing-sheet': 'Worksheet missing',
};

export default function MoneyWorkbookStaging({ money, store = null, decisionStore = null, initialPackage = null, loadXlsx = null }) {
  const data = useMemo(() => (money && money.data) || {}, [money]);
  const st = useMemo(() => store || idbStagingStore(), [store]);
  const [pkg, setPkg] = useState(initialPackage);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [openKind, setOpenKind] = useState(null);
  const ds = useMemo(() => decisionStore || idbDecisionStore(), [decisionStore]);
  const [decisions, setDecisions] = useState(emptyDecisions);
  const [savedNote, setSavedNote] = useState('');
  useEffect(() => {
    let live = true;
    ds.load()
      .then((d) => {
        if (live && d) setDecisions({ ...emptyDecisions(), ...d });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [ds]);
  const today = isoDay(new Date());
  const books = useMemo(
    () => assessBooks(data, { loaded: !money || money.booksLoaded !== false, demo: !!(money && money.booksDemo), today }),
    [data, money, today]
  );

  useEffect(() => {
    if (initialPackage) return undefined;
    let live = true;
    st.load()
      .then((p) => {
        if (live && p) setPkg(p);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [st, initialPackage]);

  // The comparison runs only when the saved records are loaded and real: "0 already in your books"
  // is evidence of "new" only then.
  const recon = useMemo(
    () =>
      pkg && books.canCompare
        ? reconcileWithExisting(pkg, { accounts: data.accounts || [], transactions: data.transactions || [] }, { accountMap: decisions.accountMap })
        : null,
    [pkg, books.canCompare, data.accounts, data.transactions, decisions.accountMap]
  );
  const items = useMemo(() => (pkg ? buildDecisionItems(pkg, recon, data) : null), [pkg, recon, data]);
  const status = useMemo(() => (items ? decisionStatus(items, decisions) : null), [items, decisions]);
  // Not memoized: the verified-copy record lives outside React and must be read on every render.
  const coverage = pkg ? backupCoverage(pkg, recon, data, { verifiedExport: getVerifiedExport(), synced: !!(money && money.booksSynced) }) : null;
  const saveDecisions = async () => {
    try {
      await ds.save({ ...decisions, savedAt: new Date().toISOString() });
      setSavedNote(`Saved on this device at ${new Date().toLocaleTimeString()}. Your books were not changed.`);
    } catch {
      setSavedNote('');
      setError('Your answers could not be saved on this device. Nothing was changed.');
    }
  };
  const summary = useMemo(() => (pkg ? summarizeStaged(pkg, recon) : null), [pkg, recon]);
  const approval = useMemo(() => {
    if (!pkg) return null;
    const a = buildApprovalSummary(pkg, recon, { debts: data.debts || [] });
    if (!books.canCompare) a.blockers.unshift('Your saved records are not available for comparison, so nothing can be called new or duplicate yet.');
    return a;
  }, [pkg, recon, data.debts, books.canCompare]);
  const queue = useMemo(() => {
    const all = pkg ? pkg.review.concat(recon ? recon.review : []) : [];
    const by = {};
    for (const i of all) (by[i.kind] || (by[i.kind] = [])).push(i);
    return Object.entries(by).sort((a, b) => b[1].length - a[1].length);
  }, [pkg, recon]);

  const stageFile = async (file) => {
    setBusy(true);
    setError('');
    setNote('');
    try {
      const XLSX = await (loadXlsx ? loadXlsx() : import('xlsx'));
      const buf = await readBuffer(file);
      const wb = XLSX.read(buf, { type: 'array' });
      setPkg(stageWorkbook(readWorkbookSheets(XLSX, wb), { fileName: file.name, today: isoDay(new Date()) }));
      setNote('Staged on screen only. Nothing was saved or changed.');
    } catch (err) {
      setError(`That file could not be read as a workbook (${(err && err.message) || 'unknown error'}). Nothing was changed.`);
    } finally {
      setBusy(false);
    }
  };
  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    await stageFile(file);
    e.target.value = '';
  };
  // A workbook sent here from the Upload panel is staged on arrival, so it is never chosen twice.
  useEffect(() => {
    const handed = takeWorkbook();
    if (handed) {
      stageFile(handed);
      const card = document.querySelector('[data-testid="money-workbook-staging"]');
      if (card && card.scrollIntoView) card.scrollIntoView({ block: 'start' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = async () => {
    try {
      await st.save(pkg);
      setNote('Staged copy saved on this device only. Your books are unchanged.');
    } catch {
      setError('The staged copy could not be saved on this device. Nothing was changed.');
    }
  };
  const clear = async () => {
    try {
      await st.clear();
      setPkg(null);
      setNote('Staged copy removed from this device. Your books were never touched.');
    } catch {
      setError('The staged copy could not be removed.');
    }
  };
  const downloadReview = () => {
    const text = buildReviewReport(pkg, recon, { debts: data.debts || [] });
    const blob = new Blob([text], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'poe-fos-staged-review-private.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const download = () => {
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'poe-fos-staged-import-summary.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <section data-testid="money-workbook-staging" className={`${CARD} space-y-3`}>
      <h3 className="text-base text-[#1A1815] font-semibold">Staged workbook import: review only</h3>
      <p className="text-[0.8125rem] text-[#5A5751] leading-relaxed">
        Choose a consolidated Money workbook. It is read on this device, kept apart from your books, and compared with what is already here.
        <strong className="text-[#1A1815]"> Nothing changes until you approve the summary in "Import the approved bank rows" below.</strong> That step only adds
        bank rows, needs a verified encrypted copy first, and can be undone.
      </p>
      <label className="block text-[0.6875rem] text-[#5A5751]">
        Workbook (.xlsx)
        <input data-testid="staging-file" type="file" accept=".xlsx,.xlsm" onChange={onFile} disabled={busy} className="block mt-1 text-[0.8125rem]" />
      </label>
      {busy && (
        <p role="status" className="text-[0.8125rem] text-[#5A5751]">
          Reading the workbook…
        </p>
      )}
      {error && (
        <p role="alert" data-testid="staging-error" className="text-[0.8125rem] text-[#991B1B]">
          {error}
        </p>
      )}
      {note && (
        <p role="status" data-testid="staging-note" className="text-[0.8125rem] text-[#5A6E3D]">
          {note}
        </p>
      )}

      {summary && (
        <div data-testid="staging-summary" className="space-y-4">
          <p className="text-[0.75rem] text-[#5A5751]">
            {summary.fileName || 'Staged workbook'} · integrity:{' '}
            <strong data-testid="staging-violations" className={summary.violations.length ? 'text-[#991B1B]' : 'text-[#5A6E3D]'}>
              {summary.violations.length ? `${summary.violations.length} rule violation(s)` : 'every workbook rule holds'}
            </strong>{' '}
            · nothing applied until you approve below
          </p>

          {approval && (
            <div data-testid="staging-approval" className="rounded-xl border border-[#E8E4DC] p-3 space-y-1">
              <h4 className="text-[0.8125rem] font-semibold text-[#1A1815]">For your approval: nothing is applied</h4>
              <ul className="list-disc pl-4 text-[0.75rem] text-[#1A1815] space-y-0.5">
                {approvalLines(approval).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <p className="text-[0.75rem] text-[#991B1B]">Not ready to apply:</p>
              <ul className="list-disc pl-4 text-[0.75rem] text-[#5A5751]" data-testid="staging-blockers">
                {approval.blockers.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <button type="button" onClick={downloadReview} className={BTN} data-testid="staging-download-review">
                Download the full review (private, from this device)
              </button>
            </div>
          )}

          <ul data-testid="staging-counts" className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[0.75rem]">
            {[
              ['Account balances', summary.counts.accountSnapshots],
              ['Actual bank rows', summary.counts.actualRows],
              ['Pending (already in balance)', summary.counts.pendingRows],
              ['Projected (never paid)', summary.counts.projectedRows],
              ['Deferred obligations', summary.counts.deferred],
              ['Rent ledger rows', summary.counts.rentRows],
              ['Debts', summary.counts.debts],
              ['Evidence rows (not transactions)', summary.counts.evidenceTotal],
              ['Needs review', summary.review.total],
            ].map(([label, n]) => (
              <li key={label} className="border border-[#E8E4DC] rounded-md px-2 py-1.5">
                <span className="block text-[#5A5751]">{label}</span>
                <strong className="text-[#1A1815] text-sm">{n}</strong>
              </li>
            ))}
          </ul>

          <div>
            <h4 className="text-[0.8125rem] font-semibold text-[#1A1815]">Account balances in the workbook</h4>
            <ul data-testid="staging-balances" className="text-[0.75rem] divide-y divide-[#E8E4DC]">
              {summary.balances.map((b) => (
                <li key={b.account} className="py-1.5 flex flex-wrap gap-x-3">
                  <span className="flex-1 min-w-[10rem] text-[#1A1815]">
                    {b.account}
                    {b.excluded ? ' · never counted as household funds' : ''}
                  </span>
                  <span>{b.balance == null ? 'no balance on file' : fmt(b.balance)}</span>
                  <span className="text-[#5A5751]">
                    {b.asOf ? `as of ${b.asOf}` : 'no date'} ·{' '}
                    {b.freshness === 'outdated' ? 'outdated' : b.freshness === 'same-day-report' ? 'reported today, not live' : 'unknown'} · unverified
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {!recon && (
            <p data-testid="staging-no-compare" role="alert" className="text-[0.75rem] text-[#991B1B]">
              The comparison with your saved records is withheld: {books.headline}
            </p>
          )}
          {recon && (
            <div data-testid="staging-reconcile">
              <h4 className="text-[0.8125rem] font-semibold text-[#1A1815]">Compared with the books on this device</h4>
              <p className="text-[0.75rem] text-[#5A5751]">
                {['duplicate', 'probable-duplicate', 'new', 'unmapped-account', 'unreadable']
                  .filter((k) => recon.counts[k])
                  .map((k) => `${recon.counts[k]} ${k.replace('-', ' ')}`)
                  .join(' · ') || 'No actual rows to compare.'}
              </p>
              <ul className="text-[0.6875rem] text-[#5A5751]">
                {recon.accountMap.map((m) => (
                  <li key={m.workbookAccount}>
                    {m.workbookAccount} → {m.accountId ? `${m.accountId} (proposed, not confirmed: ${m.basis})` : `no match yet (${m.basis})`}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {items && status && coverage && (
            <MoneyReviewDecisions
              items={items}
              decisions={decisions}
              onChange={setDecisions}
              onSave={saveDecisions}
              saved={savedNote}
              accounts={data.accounts || []}
              books={books}
              coverage={coverage}
              status={status}
            />
          )}

          {coverage && (
            <MoneyImportApply money={money} pkg={pkg} recon={recon} decisions={decisions} coverage={coverage} books={books} today={today} fileName={pkg.fileName} />
          )}

          <div>
            <h4 className="text-[0.8125rem] font-semibold text-[#1A1815]">
              Review queue ({summary.review.total}): nothing here is resolved until you approve it
            </h4>
            <ul data-testid="staging-queue" className="space-y-1">
              {queue.map(([kind, items]) => (
                <li key={kind} className="border border-[#E8E4DC] rounded-md">
                  <button
                    type="button"
                    onClick={() => setOpenKind(openKind === kind ? null : kind)}
                    aria-expanded={openKind === kind}
                    className="w-full min-h-[36px] px-2 flex items-center gap-2 text-left text-[0.75rem]"
                  >
                    <span className="flex-1 text-[#1A1815]">{KIND_LABEL[kind] || kind}</span>
                    <strong>{items.length}</strong>
                  </button>
                  {openKind === kind && (
                    <ul className="px-2 pb-2 text-[0.6875rem] text-[#5A5751] space-y-1">
                      {items.slice(0, 25).map((i) => (
                        <li key={i.id}>
                          <span className="text-[#1A1815]">{i.title}</span>
                          {i.detail ? ` · ${i.detail}` : ''}
                          {i.sheet ? ` · ${i.sheet} row ${i.sourceRow}` : ''}
                        </li>
                      ))}
                      {items.length > 25 && <li>…and {items.length - 25} more (in the downloaded summary's counts; every item is in the saved staged copy)</li>}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={BTN} onClick={save}>
              Save staged copy on this device
            </button>
            <button type="button" className={BTN} onClick={download}>
              Download summary (no records)
            </button>
            <button type="button" className={BTN} onClick={clear}>
              Remove staged copy
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
