// =============================================================================
// MoneyHouseholdBudget — the household's month, in six answers (first on Money)
// =============================================================================
// Darrell and Christina, 2026-12-28: one accurate monthly household budget that
// either of them sees on signing in. It READS the existing books (lib/household-budget.js);
// the only thing it saves is the household's own plan, category choices and account
// scope, into data.moneyPlan.budget, which rides the existing family snapshot (one
// row per household, readable and writable only by a signed-in member).
// Every amount is a button that opens the rows behind it, with where each came from.
// A total with anything unclassified, unmatched or uncovered says INCOMPLETE.
// =============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { householdMonth, planVsActual, unclassifiedGroups, withPlan, budgetSettings, BUCKETS, BUCKET_LABEL } from '../../lib/household-budget.js';
import { applyLedgerEdit, getLedgerEditor, categoryOptionsFor } from '../../lib/ledger-edit.js';
import { categoryLabel } from '../../lib/categorize.js';
import { syncStatus } from '../../lib/money-plan.js';
import { fmt } from '../../lib/format.js';
import { proposeFromWorkbook } from '../../lib/household-budget-proposal.js';
import MoneyBudgetWorkbookCard from './MoneyBudgetWorkbookCard.jsx';
import { idbStagingStore } from '../../lib/money-staging-store.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const CARD = 'bg-white border border-[#E8E4DC] rounded-2xl p-4 sm:p-5';
const EYEBROW = 'text-[0.5625rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold';
const SERIF = { fontFamily: '"Fraunces", serif' };
const BTN = `min-h-[36px] px-3 py-1.5 text-[0.75rem] rounded-full border border-[#1F3A2E] text-[#1F3A2E] hover:bg-[#FAF8F4] ${FOCUS}`;
const money = (n) => (n == null ? '—' : fmt(n));
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const shift = (key, by) => {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 1 + by, 1));
};
const monthName = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
};
function readMarker() {
  try {
    return localStorage.getItem('poe-snapshot-marker');
  } catch (_) {
    return null;
  }
}

function RowsTable({ rows, label }) {
  if (!rows.length) return <p className="text-[0.75rem] text-[#5A5751] py-2">No records in this part for the month.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[0.75rem]" data-testid="budget-rows">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="text-left text-[#5A5751]">
            <th scope="col" className="pr-2 py-1">
              Date
            </th>
            <th scope="col" className="pr-2">
              Bank description
            </th>
            <th scope="col" className="pr-2">
              Account
            </th>
            <th scope="col" className="pr-2 text-right">
              Amount
            </th>
            <th scope="col">Came from</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-[#E8E4DC] align-top">
              <td className="pr-2 py-1 whitespace-nowrap">{r.date}</td>
              <td className="pr-2 break-words">{r.description}</td>
              <td className="pr-2">{r.accountName}</td>
              <td className="pr-2 text-right whitespace-nowrap">{money(r.amount)}</td>
              <td className="text-[#5A5751]">
                {r.source === 'workbook' && r.sourceRef ? `workbook, ${r.sourceRef.sheet || 'sheet'} row ${r.sourceRef.row || '?'}` : r.source || 'entered'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// An amount that opens its records. The button is the amount; the records follow it.
function Amount({ id, value, rows, label, open, setOpen, strong = false }) {
  const isOpen = open === id;
  return (
    <div>
      <button
        type="button"
        data-testid={`amt-${id}`}
        aria-expanded={isOpen}
        onClick={() => setOpen(isOpen ? null : id)}
        className={`${FOCUS} text-left underline decoration-dotted underline-offset-4 ${strong ? 'text-3xl' : 'text-xl'}`}
        style={SERIF}
      >
        {money(value)}
      </button>
      <span className="ml-2 text-[0.6875rem] text-[#5A5751]">
        {rows.length} record{rows.length === 1 ? '' : 's'}
      </span>
      {isOpen && (
        <div data-testid={`rows-${id}`} className="mt-2">
          <RowsTable rows={rows} label={label} />
        </div>
      )}
    </div>
  );
}

export default function MoneyHouseholdBudget({ money: ctx }) {
  const { data = {}, setData, currentDate = new Date(), derivedDebts = [], cloud = false } = ctx || {};
  const [month, setMonth] = useState(() => monthKey(currentDate instanceof Date ? currentDate : new Date()));
  const [open, setOpen] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [forAll, setForAll] = useState(false);
  const [picked, setPicked] = useState({});
  const [note, setNote] = useState('');
  const [proposal, setProposal] = useState(null);
  useEffect(() => {
    let live = true;
    // A read failure just shows no card; nothing here writes.
    try {
      idbStagingStore()
        .load()
        .then((pkg) => {
          if (live && pkg) setProposal(proposeFromWorkbook(pkg));
        })
        .catch(() => {});
    } catch (_) {
      /* no staged workbook on this device */
    }
    return () => {
      live = false;
    };
  }, []);
  const m = useMemo(() => householdMonth(data, { month, debts: derivedDebts, currentDate }), [data, month, derivedDebts, currentDate]);
  const lines = useMemo(() => planVsActual(m), [m]);
  const groups = useMemo(() => unclassifiedGroups(m), [m]);
  const settings = budgetSettings(data);
  const sync = syncStatus({ cloud, marker: readMarker(), updatedAt: data.moneyPlan && data.moneyPlan.updatedAt });
  const editor = getLedgerEditor();
  const options = useMemo(() => categoryOptionsFor(data.transactions), [data.transactions]);

  const startEdit = () => {
    const d = {};
    for (const k of BUCKETS) d[k] = m.plan.set && m.plan[k] != null ? String(m.plan[k]) : '';
    setDraft(d);
    setEditing(true);
  };
  const savePlan = () => {
    setData && setData((d) => ({ ...d, moneyPlan: withPlan(d.moneyPlan, { month: forAll ? null : month, plan: draft, who: 'household' }) }));
    setEditing(false);
  };
  const approve = (g) => {
    const value = picked[g.payee];
    if (!value) return;
    const r = applyLedgerEdit(editor, { field: 'category', scope: 'payee', payee: g.sample, value });
    setNote(r ? `Remembered: "${g.sample}" is now ${categoryLabel(r.value)}, for these ${r.changes.length} rows and the next ones.` : 'Nothing changed.');
  };
  const approveProposal = () => {
    const todo = Object.entries(proposal.months).filter(([k]) => !(settings.plans && settings.plans[k]));
    setData && setData((d) => ({ ...d, moneyPlan: todo.reduce((mp, [k, plan]) => withPlan(mp, { month: k, plan, who: 'household' }), d.moneyPlan) }));
    setProposal(null);
  };
  const incomplete = !m.coverage.complete;

  return (
    <section aria-labelledby="hb-h" data-testid="household-budget" className={`${CARD} space-y-4`}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-[10rem]">
          <div className={EYEBROW}>Our household · the month</div>
          <h2 id="hb-h" className="text-xl text-[#1A1815]" style={SERIF}>
            {monthName(month)}
          </h2>
        </div>
        <button type="button" data-testid="hb-prev" aria-label="Previous month" onClick={() => setMonth(shift(month, -1))} className={BTN}>
          ‹ Earlier
        </button>
        <button type="button" data-testid="hb-next" aria-label="Next month" onClick={() => setMonth(shift(month, 1))} className={BTN}>
          Later ›
        </button>
      </div>

      {incomplete && (
        <div data-testid="hb-incomplete" role="status" className="rounded-xl border border-[#B45309] bg-[#FBF7EC] p-3 text-[0.8125rem] text-[#1A1815]">
          <strong className="text-[#B45309]">INCOMPLETE — these totals are not final.</strong>
          <ul className="list-disc pl-4 mt-1">
            {m.coverage.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {proposal && Object.keys(proposal.months).some((k) => !(settings.plans && settings.plans[k])) && (
        <div data-testid="hb-proposal" className="rounded-xl border border-[#C9A227] bg-[#FBF7EC] p-3 text-[0.8125rem] text-[#1A1815]">
          <strong>Plan ready from your workbook — one approval.</strong>
          <p className="mt-1">
            Planned amounts for{' '}
            {Object.keys(proposal.months)
              .filter((k) => !(settings.plans && settings.plans[k]))
              .join(', ')}
            , from the Personal rows of the workbook you already uploaded ({proposal.rows} rows). They are tentative: the workbook marks dates and amounts to
            verify.
            {proposal.leftOut > 0 && (
              <>
                {' '}
                {proposal.leftOut} rows are left out because the workbook marks them unclear or as transfers, so planned necessities may run low until you
                decide them.
              </>
            )}{' '}
            No savings plan is in the workbook, so savings stays "not set". Business rows are not used. Months that already have your own plan are not changed.
          </p>
          <button type="button" data-testid="hb-approve-plan" onClick={approveProposal} className={`${BTN} mt-2`}>
            Approve this plan
          </button>
        </div>
      )}

      <MoneyBudgetWorkbookCard data={data} setData={setData} />

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="hb-answers">
        <div>
          <dt className="text-[0.75rem] text-[#5A5751]">1. Came into our household</dt>
          <dd>
            <Amount
              id="in"
              value={m.cameIn}
              rows={[...m.income.rows, ...m.contributions.rows]}
              label="Money that came in"
              open={open}
              setOpen={setOpen}
              strong
            />
            <div className="text-[0.6875rem] text-[#5A5751]">
              Pay and income {money(m.income.total)} · from our business {money(m.contributions.total)} (counted once)
            </div>
          </dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-[#5A5751]">2. Went toward necessities</dt>
          <dd>
            <Amount id="nec" value={m.necessities.total} rows={m.necessities.rows} label="Necessities" open={open} setOpen={setOpen} strong />
            <div className="text-[0.6875rem] text-[#5A5751]">
              Of this, debt payments {money(m.necessities.debtPayments.total)} (already inside, not added again)
            </div>
          </dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-[#5A5751]">3. Went toward things we could live without</dt>
          <dd>
            <Amount
              id="dis"
              value={m.discretionary.total}
              rows={m.discretionary.rows}
              label="Things we could live without"
              open={open}
              setOpen={setOpen}
              strong
            />
          </dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-[#5A5751]">4. Saved</dt>
          <dd>
            <Amount id="sav" value={m.savings.net} rows={m.savings.rows} label="Savings moves" open={open} setOpen={setOpen} strong />
            <div className="text-[0.6875rem] text-[#5A5751]">
              Put in {money(m.savings.contributions)} · taken out {money(m.savings.withdrawals)} · net {money(m.savings.net)}
            </div>
          </dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-[#5A5751]">5. Given</dt>
          <dd>
            <Amount id="giv" value={m.giving.total} rows={m.giving.rows} label="Giving" open={open} setOpen={setOpen} strong />
          </dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-[#5A5751]">6. Debt we owe (as of {m.debt.asOf || 'a date not recorded'})</dt>
          <dd>
            <span data-testid="hb-debt" className="text-3xl" style={SERIF}>
              {money(m.debt.total)}
            </span>
            <div className="text-[0.6875rem] text-[#5A5751]">
              {m.debt.count} debts · monthly minimums {money(m.debt.monthlyMinimums)} · paid this month {money(m.debt.paidThisMonth)} (inside Necessities)
              {m.debt.unverified > 0 && (
                <>
                  {' '}
                  · <span className="text-[#B45309]">{m.debt.unverified} without a dated balance</span>
                </>
              )}
              {m.debt.other.count > 0 && <> · business debts {money(m.debt.other.total)} are kept apart</>}
            </div>
            {settings.debtList && settings.debtList.items && settings.debtList.items.length > 0 && (
              <div data-testid="hb-debt-workbook" className="text-[0.75rem] text-[#5A5751] mt-1">
                Workbook's own debt list (estimates to check, not counted above): {settings.debtList.items.length} accounts, opening{' '}
                {money(settings.debtList.items.reduce((a, d) => a + d.opening, 0))}, regular payments{' '}
                {money(settings.debtList.items.reduce((a, d) => a + d.regular, 0))} a month.
              </div>
            )}
          </dd>
        </div>
      </dl>

      <div>
        <div className="flex items-center gap-2">
          <h3 className={EYEBROW}>Planned and actual</h3>
          {!editing && (
            <button type="button" data-testid="hb-edit-plan" onClick={startEdit} className={BTN}>
              {m.plan.set ? 'Change plan' : 'Set plan'}
            </button>
          )}
        </div>
        <table className="w-full text-[0.8125rem] mt-1" data-testid="hb-plan">
          <caption className="sr-only">Planned and actual amounts for the month</caption>
          <thead>
            <tr className="text-left text-[#5A5751]">
              <th scope="col" className="py-1">
                Line
              </th>
              <th scope="col" className="text-right">
                Planned
              </th>
              <th scope="col" className="text-right">
                Actual
              </th>
              <th scope="col" className="text-right">
                Difference
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((r) => (
              <tr key={r.key} className="border-t border-[#E8E4DC]" data-testid={`hb-plan-${r.key}`}>
                <th scope="row" className="py-1 text-left font-normal">
                  {BUCKET_LABEL[r.key]}
                </th>
                <td className="text-right">
                  {editing ? (
                    <input
                      aria-label={`Planned ${BUCKET_LABEL[r.key]}`}
                      inputMode="decimal"
                      value={draft[r.key] ?? ''}
                      onChange={(e) => setDraft({ ...draft, [r.key]: e.target.value })}
                      className={`w-24 text-right border border-[#E8E4DC] rounded px-1 ${FOCUS}`}
                    />
                  ) : r.planned == null ? (
                    'not set'
                  ) : (
                    money(r.planned)
                  )}
                </td>
                <td className="text-right">{money(r.actual)}</td>
                <td className="text-right">{r.diff == null ? '—' : money(r.diff)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {editing && (
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[0.75rem]">
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={forAll} onChange={(e) => setForAll(e.target.checked)} /> Use for every month without its own plan
            </label>
            <button type="button" data-testid="hb-save-plan" onClick={savePlan} className={BTN}>
              Save plan
            </button>
            <button type="button" onClick={() => setEditing(false)} className={BTN}>
              Cancel
            </button>
          </div>
        )}
        <p className="text-[0.6875rem] text-[#5A5751] mt-1" data-testid="hb-sync">
          {sync.state === 'synced' ? 'Saved for both of us on the household record.' : sync.label}. {sync.detail}
        </p>
      </div>

      <div className="text-[0.75rem] text-[#5A5751]" data-testid="hb-reserve">
        Reserve goal {money(m.reserve.goal)} — a goal, not savings. Savings accounts hold{' '}
        {m.reserve.savingsBalance == null ? 'unknown (no savings account set up)' : money(m.reserve.savingsBalance)}.
      </div>

      {groups.length > 0 && (
        <div data-testid="hb-unclassified">
          <h3 className={EYEBROW}>
            Not classified yet · {money(m.unclassified.moneyOut)} out · {money(m.unclassified.moneyIn)} in
          </h3>
          <p className="text-[0.75rem] text-[#5A5751]">
            These stay out of the six answers until you choose. One choice is remembered for that payee, every row, now and next time.
          </p>
          <ul className="divide-y divide-[#E8E4DC]">
            {groups.slice(0, 12).map((g) => (
              <li key={g.payee} className="py-2 flex flex-wrap items-center gap-2 text-[0.75rem]">
                <span className="flex-1 min-w-[8rem] break-words">
                  {g.sample}{' '}
                  <span className="text-[#5A5751]">
                    · {g.count} row{g.count === 1 ? '' : 's'} · out {money(g.moneyOut)} · in {money(g.moneyIn)}
                  </span>
                </span>
                {editor && !editor.demo ? (
                  <>
                    <select
                      aria-label={`Category for ${g.sample}`}
                      value={picked[g.payee] || ''}
                      onChange={(e) => setPicked({ ...picked, [g.payee]: e.target.value })}
                      className={`border border-[#E8E4DC] rounded px-1 min-h-[36px] ${FOCUS}`}
                    >
                      <option value="">Choose…</option>
                      {options.map((o) => (
                        <option key={o} value={o}>
                          {categoryLabel(o)}
                        </option>
                      ))}
                    </select>
                    <button type="button" data-testid="hb-approve-rule" disabled={!picked[g.payee]} onClick={() => approve(g)} className={BTN}>
                      Approve and remember
                    </button>
                  </>
                ) : (
                  <span className="text-[#5A5751]">Open Transactions to categorize.</span>
                )}
              </li>
            ))}
          </ul>
          {note && (
            <p role="status" className="text-[0.75rem] text-[#5A6E3D]">
              {note}
            </p>
          )}
        </div>
      )}

      <details className="text-[0.75rem]" data-testid="hb-scope">
        <summary className="cursor-pointer text-[#1F3A2E]">What is counted, and what is kept apart</summary>
        <ul className="list-disc pl-4 mt-1 text-[#1A1815]">
          <li>Household accounts counted: {m.scope.household.join(', ') || 'none yet'}.</li>
          <li>Business accounts kept apart: {m.scope.business.join(', ') || 'none'}.</li>
          <li>Excluded (not household money): {m.scope.excluded.join(', ') || 'none'}.</li>
          {m.scope.unknown.length > 0 && <li>Not assigned to anyone yet, so not counted: {m.scope.unknown.join(', ')}.</li>}
          <li>
            Set aside, not counted as income or spending: {m.setAside.internal} household-to-household transfer rows, {m.setAside.toBusiness.length} sent to the
            business, {m.setAside.held.length} held for others, {m.setAside.unmatched.length} unmatched.
          </li>
          {m.coverage.outdatedBalances.length > 0 && (
            <li>Bank balances outdated or never checked: {m.coverage.outdatedBalances.map((o) => `${o.account} (${o.since || 'never'})`).join(', ')}.</li>
          )}
        </ul>
      </details>
    </section>
  );
}
