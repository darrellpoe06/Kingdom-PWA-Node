// Taxes for the people who work for us, both sides (DR-2317).
//
// Darrell, 2026-12-24: "once our 1099 workers go past a certain amount of money...
// we want it to automatically give them what they're going to need for the end of
// the year taxes, and the same for us... do the things that are proper."
import React, { useCallback, useEffect, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import ReportActions from '../../components/ReportActions.jsx';
import { localToday } from '../../lib/giving-records.js';
import { ASKS_BUSINESS, HOW, LINKS, OPS, daySaid, dueDay, howSaid, money, standing, toDo } from './worker-year.js';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const LINK = 'underline inline-flex items-center min-h-[44px] text-[#2F5D50] focus:outline focus:outline-2';
const Out = ({ to, children }) => (
  <a className={LINK} href={to} target="_blank" rel="noreferrer">
    {children}
  </a>
);
const COLUMNS = [
  { key: 'on', label: 'Day', type: 'date' },
  { key: 'for', label: 'For' },
  { key: 'how', label: 'How it was paid' },
  { key: 'amount', label: 'Amount', type: 'money', align: 'right' },
];
const linesOf = (lines) => (lines || []).map((l) => ({ on: l.on, for: l.for || '', how: howSaid(l), amount: Number(l.amount) }));

/** A worker's own page: every payment, the total, and what to do. Nothing to ask us for. */
export function MyPayYear({ ops = OPS, today = localToday() }) {
  // In the first months of a year, people are doing last year's taxes.
  const now = Number(today.slice(0, 4));
  const [year, setYear] = useState(Number(today.slice(5, 7)) <= 4 ? now - 1 : now);
  const [r, setR] = useState(null);
  useEffect(() => {
    let live = true;
    ops.mine(year).then((x) => live && setR(x));
    return () => {
      live = false;
    };
  }, [ops, year]);
  if (!r) return null;
  const rows = (r.ok && r.data) || [];
  if (r.ok && !rows.length && year === now) return null; // nobody has been paid yet: nothing to show
  return (
    <section className={CARD} data-testid="my-pay-year">
      <h3 className={H}>Your pay and your taxes</h3>
      <label className={SMALL}>
        Year
        <select className={FIELD} value={year} data-testid="my-pay-pick" onChange={(e) => setYear(Number(e.target.value))}>
          {[now, now - 1].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      {!r.ok && <p className="text-sm text-[#8C2F2F] mt-2">This could not be read just now: {r.reason}.</p>}
      {r.ok && !rows.length && <p className="text-sm text-[#1A1815] mt-2">No payments are written down for {year}.</p>}
      {rows.map((p) => {
        const s = standing(p, year);
        return (
          <div key={p.payer} className="mt-2" data-testid="my-pay">
            <p className="text-sm text-[#1A1815]">
              <strong>{p.payer}</strong> paid you {money(Number(p.counted) + Number(p.not_counted))} in {year}, in {p.lines.length}{' '}
              {p.lines.length === 1 ? 'payment' : 'payments'}.
            </p>
            {s.needsW9 && (
              <p className="text-sm text-[#1A1815] mt-1" data-testid="my-w9">
                Please fill in and sign a W-9 and hand it to us in person. It has your tax number, so do not type it here or text it. Without it, the law can
                make us hold back part of your pay for tax. <Out to={LINKS.w9}>Get the W-9 from the IRS</Out>
              </p>
            )}
            {s.needsForm && !p.form_given && (
              <p className="text-sm text-[#1A1815] mt-1" data-testid="my-form">
                You passed {money(s.limit)}
                {s.about ? ' (the last limit we have checked)' : ''}, so you will get a Form 1099-NEC from us by {daySaid(dueDay(year))}.
              </p>
            )}
            {p.form_given && (
              <p className="text-sm text-[#1A1815] mt-1">
                Your {year} Form 1099-NEC was given to you on {daySaid(p.form_given)}. If you cannot find it, tell us.
              </p>
            )}
            {!s.needsForm && (
              <p className={`${SMALL} mt-1`}>You may not get a tax form from us for this amount. It is still income: it goes on your taxes either way.</p>
            )}
            <p className={`${SMALL} mt-1`}>
              Nothing was held back for tax. Many workers set some of each payment aside, and some pay the IRS four times a year. A tax preparer can tell you
              what fits you.
            </p>
            <details className={SMALL}>
              <summary className="cursor-pointer min-h-[44px] flex items-center">Every payment</summary>
              <ul>
                {linesOf(p.lines).map((l, i) => (
                  <li key={`${l.on}-${i}`}>{`${daySaid(l.on)}: ${money(l.amount)}${l.for ? `, ${l.for}` : ''}. ${l.how}.`}</li>
                ))}
              </ul>
            </details>
            <ReportActions
              label="Keep a copy"
              filenameBase={`my-pay-${year}`}
              buildModel={() => ({
                title: `Pay received in ${year}`,
                subtitle: `From ${p.payer}`,
                meta: [
                  { label: 'Total', value: money(Number(p.counted) + Number(p.not_counted)) },
                  { label: 'This is', value: 'a list of payments, not a tax form' },
                ],
                columns: COLUMNS,
                groups: [{ label: p.payer, rows: linesOf(p.lines) }],
              })}
            />
          </div>
        );
      })}
    </section>
  );
}

function OneWorker({ w, year, instanceId, ops, reload }) {
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const s = standing(w, year);
  const todo = toDo(w, year);
  const run = async (go) => {
    setBusy(true);
    setBad('');
    const r = await go();
    setBusy(false);
    if (!r.ok) setBad(`Not saved: ${r.reason}.`);
    else reload();
  };
  const tax = (patch) => run(() => ops.tax(instanceId, { worker: w.worker, w9_on: w.w9_on || null, corporation: w.corporation, ...patch }));
  return (
    <li className="border-t border-[#E8E4DC] py-3" data-testid={`worker-${w.worker}`}>
      <p className="text-sm text-[#1A1815]">
        <strong>{w.name}</strong>: {money(w.counted)}
        {Number(w.not_counted) > 0 ? `, and ${money(w.not_counted)} by card or as an app business payment, which that company reports` : ''}
      </p>
      <p className={SMALL} data-testid="worker-standing">
        {w.corporation
          ? 'A corporation: usually no form.'
          : s.reached
            ? `Over the ${money(s.limit)} line${s.about ? ' (the last limit we have checked)' : ''}: a Form 1099-NEC is due.`
            : `${money(s.left)} under the ${money(s.limit)} line.`}
        {w.signs_in ? ' They see their own total here.' : ' They have no account, so they cannot see this. Print it for them.'}
      </p>
      {todo.length > 0 && (
        <ul className="text-sm text-[#1A1815] list-disc pl-5 my-1" data-testid="worker-todo">
          {todo.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      <label className="flex items-center gap-3 min-h-[44px] text-sm text-[#1A1815]">
        <input
          type="checkbox"
          className="w-5 h-5"
          checked={!!w.w9_on}
          disabled={busy}
          data-testid="w9"
          onChange={(e) => tax({ w9_on: e.target.checked ? localToday() : null })}
        />
        <span>We have their signed W-9{w.w9_on ? `, since ${daySaid(w.w9_on)}` : ''}</span>
      </label>
      <label className="flex items-center gap-3 min-h-[44px] text-sm text-[#1A1815]">
        <input type="checkbox" className="w-5 h-5" checked={!!w.corporation} disabled={busy} onChange={(e) => tax({ corporation: e.target.checked })} />
        <span>The W-9 says they are a corporation</span>
      </label>
      {s.needsForm && (
        <label className="flex items-center gap-3 min-h-[44px] text-sm text-[#1A1815]">
          <input
            type="checkbox"
            className="w-5 h-5"
            checked={!!w.form_given}
            disabled={busy}
            data-testid="form-given"
            onChange={(e) => tax({ year, given: e.target.checked ? localToday() : null })}
          />
          <span>
            Their {year} form was given to them and filed with the IRS{w.form_given ? `, ${daySaid(w.form_given)}` : ''}
          </span>
        </label>
      )}
      <details className={SMALL}>
        <summary className="cursor-pointer min-h-[44px] flex items-center">{`Every payment (${w.lines.length})`}</summary>
        <ul>
          {w.lines.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-2 py-1">
              <span>{`${daySaid(l.on)}: ${money(l.amount)}${l.for ? `, ${l.for}` : ''}`}</span>
              <select
                className="border border-[#E8E4DC] bg-white text-[#1A1815] px-2 min-h-[44px]"
                value={l.how || ''}
                disabled={busy}
                aria-label={`How ${money(l.amount)} was paid`}
                data-testid={`how-${l.id}`}
                onChange={(e) => run(() => ops.say(l.id, e.target.value))}
              >
                {!l.how && <option value="">How was it paid?</option>}
                {Object.entries(HOW).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              {ASKS_BUSINESS.includes(l.how) && (
                <select
                  className="border border-[#E8E4DC] bg-white text-[#1A1815] px-2 min-h-[44px]"
                  value={l.business == null ? '' : l.business ? 'yes' : 'no'}
                  disabled={busy}
                  aria-label={`Was ${money(l.amount)} sent as a business payment`}
                  data-testid={`business-${l.id}`}
                  onChange={(e) => run(() => ops.say(l.id, l.how, e.target.value === 'yes'))}
                >
                  {l.business == null && <option value="">Personal or business?</option>}
                  <option value="no">Sent to them as a person</option>
                  <option value="yes">Sent as goods and services, or to a business account</option>
                </select>
              )}
              <input
                className="border border-[#E8E4DC] bg-white text-[#1A1815] px-2 min-h-[44px]"
                defaultValue={l.ref || ''}
                maxLength={120}
                placeholder="Number or note"
                aria-label={`Confirmation number or note for ${money(l.amount)}`}
                onBlur={(e) =>
                  e.target.value.trim() && e.target.value.trim() !== (l.ref || '') && run(() => ops.say(l.id, l.how, l.business ?? null, e.target.value))
                }
              />
              {!l.job && (
                <button
                  type="button"
                  className={PLAIN}
                  disabled={busy}
                  onClick={() => window.confirm('Take this payment off the list?') && run(() => ops.correct(l.id, null, true))}
                >
                  It was a mistake
                </button>
              )}
            </li>
          ))}
        </ul>
      </details>
      {bad && <p className="text-sm text-[#8C2F2F]">{bad}</p>}
    </li>
  );
}

/** The owner's page: every worker, the year's total, and what is left to do. */
export default function WorkerYear({ instanceId, invites = [], ops = OPS, today = localToday() }) {
  const now = Number(today.slice(0, 4));
  const [year, setYear] = useState(Number(today.slice(5, 7)) <= 2 ? now - 1 : now);
  const [r, setR] = useState(null);
  const [form, setForm] = useState({ who: '', name: '', amount: '', on: today, how: 'check', what: '' });
  const [said, setSaid] = useState('');
  const load = useCallback(() => ops.year(instanceId, year).then(setR), [ops, instanceId, year]);
  useEffect(() => {
    if (instanceId) load();
  }, [instanceId, load]);
  const workers = (r?.ok && r.data) || [];
  const due = workers.filter((w) => standing(w, year).needsForm);
  const known = [
    ...new Map(
      (invites || [])
        .filter((i) => ['field_worker', 'manager'].includes(i.role_label) && i.claimed_by && !i.revoked && i.display_name)
        .map((i) => [i.claimed_by, i.display_name])
    ).entries(),
  ];
  const add = async () => {
    const name = form.who ? known.find(([id]) => id === form.who)?.[1] : form.name.trim();
    const res = await ops.pay(instanceId, { worker: form.who, name, amount: Number(form.amount), on: form.on, how: form.how, what: form.what.trim() });
    setSaid(res.ok ? `Written down: ${money(form.amount)} to ${name}.` : `Not saved: ${res.reason}.`);
    if (res.ok) {
      setForm((f) => ({ ...f, amount: '', what: '' }));
      load();
    }
  };
  return (
    <section className={CARD} data-testid="worker-year">
      <h3 className={H}>Worker pay and taxes</h3>
      <label className={SMALL}>
        Year
        <select className={FIELD} value={year} data-testid="worker-year-pick" onChange={(e) => setYear(Number(e.target.value))}>
          {[now, now - 1, now - 2].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      {r && !r.ok && <p className="text-sm text-[#8C2F2F] mt-2">This could not be read just now: {r.reason}.</p>}
      {r?.ok && (
        <>
          <p className="text-sm text-[#1A1815] mt-2" data-testid="year-says">
            {workers.length === 0
              ? `No pay is written down for ${year} yet.`
              : `${due.length === 0 ? 'Nobody needs' : due.length === 1 ? '1 worker needs' : `${due.length} workers need`} a ${year} Form 1099-NEC. ${due.length ? `Due ${daySaid(dueDay(year))}, to them and to the IRS.` : ''}`}
          </p>
          <ul>
            {workers.map((w) => (
              <OneWorker key={w.worker} w={w} year={year} instanceId={instanceId} ops={ops} reload={load} />
            ))}
          </ul>
          {workers.length > 0 && (
            <ReportActions
              label="For your tax preparer"
              filenameBase={`worker-pay-${year}`}
              buildModel={() => ({
                title: `Worker pay, ${year}`,
                subtitle: 'Every payment written down in Poe Properties',
                meta: [{ label: 'Workers who need a Form 1099-NEC', value: due.map((w) => `${w.name} ${money(w.counted)}`).join('; ') || 'none' }],
                columns: COLUMNS,
                groups: workers.map((w) => ({ label: w.name, rows: linesOf(w.lines) })),
              })}
            />
          )}
        </>
      )}
      <div className="border-t border-[#E8E4DC] mt-3 pt-3" data-testid="pay-form">
        <p className="text-sm font-semibold text-[#1A1815]">Write down a payment that was not for one job</p>
        <p className={SMALL}>
          Pay for a job is written on the job, with We paid them, and is counted here by itself. Either one goes to the books by itself. Pay written only in
          Money, by hand or from the bank, is not in this total: write it here too. The books match the two by name, amount and day, so it is not counted twice
          there.
        </p>
        <div className="grid gap-2 sm:grid-cols-2 mt-2">
          <label className={SMALL}>
            Who
            <select className={FIELD} value={form.who} data-testid="pay-who" onChange={(e) => setForm({ ...form, who: e.target.value })}>
              <option value="">Someone with no account</option>
              {known.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {!form.who && (
            <label className={SMALL}>
              Their name
              <input className={FIELD} value={form.name} data-testid="pay-name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
          )}
          <label className={SMALL}>
            How much ($)
            <input
              className={FIELD}
              inputMode="decimal"
              value={form.amount}
              data-testid="pay-amount"
              onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/[^\d.]/g, '') })}
            />
          </label>
          <label className={SMALL}>
            The day
            <input className={FIELD} type="date" max={today} value={form.on} onChange={(e) => setForm({ ...form, on: e.target.value })} />
          </label>
          <label className={SMALL}>
            How it was paid
            <select className={FIELD} value={form.how} data-testid="pay-how" onChange={(e) => setForm({ ...form, how: e.target.value })}>
              {Object.entries(HOW).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className={SMALL}>
            What for
            <input className={FIELD} value={form.what} placeholder="Mowing in June" onChange={(e) => setForm({ ...form, what: e.target.value })} />
          </label>
        </div>
        <button
          type="button"
          className={`${MAIN} mt-2`}
          disabled={!(Number(form.amount) > 0) || (!form.who && !form.name.trim()) || !form.on}
          data-testid="pay-save"
          onClick={add}
        >
          Write it down
        </button>
        {said && (
          <p role="status" className="text-sm text-[#1A1815] mt-2">
            {said}
          </p>
        )}
      </div>
      <details className={`${SMALL} border-t border-[#E8E4DC] mt-3 pt-1`} data-testid="how-to-file">
        <summary className="cursor-pointer min-h-[44px] flex items-center text-[#1A1815]">How to send the forms</summary>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            Get each worker&rsquo;s signed W-9, on paper, and keep it locked up. Their tax number is never typed into this page.{' '}
            <Out to={LINKS.w9}>The W-9</Out>
          </li>
          <li>
            File free at the IRS, which also makes the worker&rsquo;s copy. It needs a code the IRS can take up to 45 days to give, so ask for it early.{' '}
            <Out to={LINKS.iris}>IRS free filing (IRIS)</Out>
          </li>
          <li>
            No code in time? A tax preparer or a paid filing service can file without yours, and fewer than 10 forms may go on the IRS&rsquo;s own paper forms,
            ordered from the IRS. A copy printed from a website is not accepted.
          </li>
          <li>
            Give the worker their copy by the same day, then tick it above. Keep everything three years or more. Illinois asks for these only when it writes to
            you.
          </li>
          <li>
            Someone you direct like an employee, with your hours and your tools, may be an employee and not a 1099 worker. Ask your tax preparer.{' '}
            <Out to={LINKS.nec}>The IRS&rsquo;s instructions</Out>
          </li>
        </ol>
      </details>
    </section>
  );
}
