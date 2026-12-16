// =============================================================================
// MoneyReviewDecisions — answer the staged workbook's questions (DR-1967)
// =============================================================================
// Review-only. Confirms which of your accounts each workbook account is, answers
// the possible duplicates and the workbook's own blocking items, and shows what
// protects the records an import would change. Answers are saved on THIS device
// in their own store; no balance, transaction, bill or debt is written.
// Native fieldsets, radios and labels throughout, so a keyboard and a screen
// reader reach every choice; the save result is announced in a live region.
// =============================================================================
import React, { useId, useState } from 'react';
import { BLOCKING_CHOICES, DUPLICATE_CHOICES, isAnswered, setAccount, setAnswer } from '../../lib/money-review-decisions.js';
import { fmt } from '../../lib/format.js';

const BTN =
  'min-h-[44px] px-4 rounded-lg border border-[#C9C3B6] text-[0.8125rem] text-[#1A1815] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E3D] disabled:opacity-50';
const FIELD =
  'min-h-[44px] w-full rounded-lg border border-[#C9C3B6] bg-white px-2 text-[0.8125rem] text-[#1A1815] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E3D]';

function Choice({ name, value, checked, onChange, children }) {
  return (
    <label className="flex items-start gap-2 min-h-[44px] py-1 text-[0.8125rem] text-[#1A1815]">
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="mt-1 h-5 w-5 shrink-0" />
      <span>{children}</span>
    </label>
  );
}

const rowText = (r) => `${r.date || 'no date'} · ${r.account || ''} · ${r.amount == null ? 'no amount' : fmt(r.amount)} · ${r.description || ''}`;

export default function MoneyReviewDecisions({ items, decisions, onChange, onSave, saved, accounts, books, coverage, status }) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const set = (id, v) => onChange(setAnswer(decisions, id, v));
  const save = async () => {
    setBusy(true);
    try {
      await onSave();
    } finally {
      setBusy(false);
    }
  };
  const accountName = (a) => `${a.name || a.displayName || a.id}${a.last4 || a.mask ? ` ending ${a.last4 || a.mask}` : ''}`;

  return (
    <section data-testid="review-decisions" aria-labelledby={`${uid}-h`} className="rounded-xl border border-[#E8E4DC] p-3 space-y-4">
      <h4 id={`${uid}-h`} className="text-[0.875rem] font-semibold text-[#1A1815]">
        Your answers: saved on this device only, nothing applied
      </h4>

      <div data-testid="books-readiness" role={books.canCompare ? 'status' : 'alert'} className="text-[0.75rem]">
        <p className={books.canCompare ? 'text-[#5A6E3D]' : 'text-[#991B1B] font-semibold'}>{books.headline}</p>
        {books.warnings.map((w) => (
          <p key={w} className="text-[#5A5751]">
            {w}
          </p>
        ))}
      </div>

      <p data-testid="decision-progress" className="text-[0.75rem] text-[#1A1815]">
        {status.allAnswered
          ? 'Every question is answered.'
          : `${status.open} still need an answer: ${status.accounts.total - status.accounts.done} account match(es), ${status.duplicates.total - status.duplicates.done} possible duplicate(s), ${status.blocking.total - status.blocking.done} blocking item(s).`}
      </p>

      {items.accounts.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-[0.8125rem] font-semibold text-[#1A1815]">1. Which of your accounts is each workbook account?</legend>
          {!books.canCompare && <p className="text-[0.75rem] text-[#991B1B]">Your saved accounts are not available, so there is nothing to choose from yet.</p>}
          {items.accounts.map((a) => {
            const fid = `${uid}-acct-${a.workbookAccount.replace(/\W+/g, '-')}`;
            const chosen = decisions.accountMap[a.workbookAccount] || '';
            return (
              <div key={a.id} className="space-y-1">
                <label htmlFor={fid} className="block text-[0.8125rem] text-[#1A1815]">
                  {a.workbookAccount}
                  <span className="block text-[0.6875rem] text-[#5A5751]">{a.proposed ? `Proposed: ${a.basis}` : a.basis}</span>
                </label>
                <select
                  id={fid}
                  className={FIELD}
                  value={chosen}
                  disabled={!books.canCompare}
                  onChange={(e) => onChange(setAccount(decisions, a.workbookAccount, e.target.value))}
                >
                  <option value="">{a.proposed ? 'Choose to confirm…' : 'Choose an account…'}</option>
                  {accounts.map((x) => (
                    <option key={x.id} value={x.id}>
                      {accountName(x)}
                      {x.id === a.proposed ? ' (proposed)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </fieldset>
      )}

      {items.duplicates.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-[0.8125rem] font-semibold text-[#1A1815]">2. Possible duplicates ({items.duplicates.length})</legend>
          {items.duplicates.map((d) => (
            <div key={d.id} role="group" aria-label={d.title} className="rounded-lg border border-[#E8E4DC] p-2 space-y-1">
              <p className="text-[0.75rem] text-[#1A1815]">Workbook: {rowText(d.row)}</p>
              <p className="text-[0.75rem] text-[#5A5751]">
                {d.existing ? `Already saved: ${d.existing.date} · ${fmt(d.existing.amount)} · ${d.existing.description || d.existing.desc || ''}` : d.detail}
              </p>
              {DUPLICATE_CHOICES.map(([v, label]) => (
                <Choice
                  key={v}
                  name={`${uid}-${d.id}`}
                  value={v}
                  checked={(decisions.answers[d.id] || {}).choice === v}
                  onChange={(c) => set(d.id, { choice: c })}
                >
                  {label}
                </Choice>
              ))}
            </div>
          ))}
        </fieldset>
      )}

      {items.blocking.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="text-[0.8125rem] font-semibold text-[#1A1815]">3. The workbook's own blocking items ({items.blocking.length})</legend>
          {items.blocking.map((b) => {
            const a = decisions.answers[b.id] || {};
            const needsNote = a.choice === 'correct' && !String(a.note || '').trim();
            return (
              <div key={b.id} role="group" aria-label={b.title} className="rounded-lg border border-[#E8E4DC] p-2 space-y-1">
                <p className="text-[0.8125rem] font-semibold text-[#1A1815]">{b.title}</p>
                <p className="text-[0.75rem] text-[#5A5751]">
                  {b.detail}
                  {b.sheet ? ` (${b.sheet}, row ${b.sourceRow})` : ''}
                </p>
                {BLOCKING_CHOICES.map(([v, label]) => (
                  <Choice key={v} name={`${uid}-${b.id}`} value={v} checked={a.choice === v} onChange={(c) => set(b.id, { choice: c })}>
                    {label}
                  </Choice>
                ))}
                <label className="block text-[0.6875rem] text-[#5A5751]">
                  Your note or correction{a.choice === 'correct' ? ' (required)' : ' (optional)'}
                  <textarea
                    className={`${FIELD} min-h-[64px] py-1`}
                    value={a.note || ''}
                    aria-invalid={needsNote}
                    onChange={(e) => set(b.id, { note: e.target.value })}
                  />
                </label>
                {needsNote && (
                  <p role="alert" className="text-[0.75rem] text-[#991B1B]">
                    Write the correction so this answer counts.
                  </p>
                )}
                {isAnswered('blocking', a) && <p className="text-[0.6875rem] text-[#5A6E3D]">Answered.</p>}
              </div>
            );
          })}
        </fieldset>
      )}

      <div data-testid="backup-coverage" className="rounded-lg border border-[#E8E4DC] p-2 space-y-1">
        <h5 className="text-[0.8125rem] font-semibold text-[#1A1815]">4. Backup coverage for what an import would change</h5>
        <table className="w-full text-[0.75rem]">
          <caption className="sr-only">What an import would change and whether the verified copy holds it</caption>
          <thead>
            <tr className="text-left text-[#5A5751]">
              <th scope="col">Records</th>
              <th scope="col">Import would touch</th>
              <th scope="col">This device holds</th>
              <th scope="col">In the verified copy</th>
            </tr>
          </thead>
          <tbody>
            {coverage.rows.map((r) => (
              <tr key={r.key}>
                <th scope="row" className="text-left font-normal">
                  {r.key}
                </th>
                <td>{r.wouldChange}</td>
                <td>{r.deviceHolds}</td>
                <td>{r.copyMatchesScreen ? 'yes, matches' : r.inDeviceCopy ? 'yes, but changed since' : 'no copy yet'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="list-disc pl-4 text-[0.75rem] text-[#991B1B]">
          {coverage.reasons.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="text-[0.75rem] text-[#1A1815]">Result: {coverage.readyToApply ? 'the copy covers what an import can change. Nothing is approved until you approve the summary below.' : 'not ready to apply. Nothing is approved.'}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} onClick={save} disabled={busy} data-testid="decisions-save">
          Confirm and save my answers
        </button>
        <span role="status" aria-live="polite" data-testid="decisions-status" className="text-[0.75rem] text-[#5A6E3D]">
          {saved}
        </span>
      </div>
    </section>
  );
}
