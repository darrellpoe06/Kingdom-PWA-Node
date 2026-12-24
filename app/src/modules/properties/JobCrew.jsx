// =============================================================================
// JobCrew — who is on this job: add, choose what they see, take off (DR-2293)
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import { PARTS, SEES, addToJob, answerLine, changeCrew, crewText, loadCrew, partOf, payCrew, priceSaid } from './job-crew.js';
import { localToday } from '../../lib/giving-records.js';
import { SignedRecord } from './SignYes.jsx';
import { HOW, OPS as PAY } from './worker-year.js';
import { phoneLoginEmail } from '../../lib/supabase.js';
import { smsHref } from '../../lib/dispatch.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;
const field = 'block w-full text-sm border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] mt-1';
const day = (v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const CLOUD = Object.freeze({ loadCrew, addToJob, changeCrew, payCrew, sayHow: PAY.correct });
const go = (href) => {
  if (href && typeof window !== 'undefined') window.location.href = href;
};

/** What we paid them. It starts at what they said it would cost, and goes to the books and the 1099 total by itself. */
function Paid({ c, busy, act }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(c.paid_amount || priceSaid(c.answer));
  const [on, setOn] = useState(c.paid_on || localToday());
  const [how, setHow] = useState(c.paid_how || 'check');
  if (c.paid_amount && !open)
    return (
      <p className="text-sm text-[#1A1815]" data-testid="crew-paid">
        Paid ${Number(c.paid_amount).toFixed(2)} on {day(`${c.paid_on}T12:00:00`)}.{' '}
        {c.paid_tx_id ? 'In the books.' : 'It goes to the books when PoeTech opens.'}{' '}
        {!c.paid_tx_id && (
          <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2" onClick={() => setOpen(true)}>
            Change
          </button>
        )}
      </p>
    );
  if (!open)
    return (
      <button type="button" className={`${ghost} mt-1`} onClick={() => setOpen(true)}>
        We paid them
      </button>
    );
  return (
    <div className="flex flex-wrap items-end gap-2 mt-1" data-testid="crew-pay">
      <label className="text-xs text-[#5A5751]">
        How much ($)
        <input className={field} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
      </label>
      <label className="text-xs text-[#5A5751]">
        The day
        <input className={field} type="date" value={on} max={localToday()} onChange={(e) => setOn(e.target.value)} />
      </label>
      <label className="text-xs text-[#5A5751]">
        How it was paid
        <select className={field} value={how} data-testid="crew-pay-how" onChange={(e) => setHow(e.target.value)}>
          {Object.entries(HOW).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className={primary}
        disabled={busy || !(Number(amount) > 0)}
        onClick={async () => {
          const r = await act.pay(c, Number(amount), on, how);
          if (r?.ok) setOpen(false);
        }}
      >
        Save
      </button>
      <button type="button" className={ghost} onClick={() => setOpen(false)}>
        Cancel
      </button>
    </div>
  );
}

function Person({ c, title, busy, act, canPay }) {
  const off = Boolean(c.ended_at);
  const said = answerLine(c.answer);
  return (
    <li className="border-t border-[#F0EDE6] py-2" data-testid="crew-person">
      <div className="text-sm text-[#1A1815]">
        {c.name}{' '}
        <span className="text-xs text-[#5A5751]">
          {partOf(c.part).short}, {day(c.added_at)}
          {off ? ` to ${day(c.ended_at)}` : c.opened_at ? '. Opened it' : '. Has not opened it yet'}
        </span>
      </div>
      {said && <p className="text-sm font-semibold text-[#2F5D50]">{said}</p>}
      {said && canPay && <SignedRecord subjectId={c.id} />}
      {canPay && c.part !== 'looking' && <Paid key={`${c.paid_amount}-${c.paid_tx_id}`} c={c} busy={busy} act={act} />}
      {!off && (
        <>
          <fieldset>
            <legend className="text-xs text-[#5A5751]">{c.name} sees and may do</legend>
            {SEES.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-xs min-h-[44px] text-[#1A1815]">
                <input type="checkbox" checked={Boolean(c[s.field])} disabled={busy} onChange={(e) => act.change(c, { [s.id]: e.target.checked })} />
                {s.label}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            {c.part === 'looking' && (
              <button type="button" className={primary} disabled={busy} onClick={() => act.choose(c)}>
                Give them the job
              </button>
            )}
            {c.phone && (
              <a className={`${ghost} inline-flex items-center`} href={smsHref(c.phone, crewText({ name: c.name, part: c.part, title, token: c.token }))}>
                Text it again
              </a>
            )}
            <button type="button" className={ghost} disabled={busy} onClick={() => act.change(c, { off: true })}>
              Take them off
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default function JobCrew({ request, workers = [], onAssign = async () => {}, canPay = false, io = CLOUD }) {
  const [state, setState] = useState(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const [f, setF] = useState({ who: '', name: '', phone: '', part: 'looking', sees: partOf('looking').sees });
  const read = useCallback(async () => setState(await io.loadCrew([request.id])), [io, request.id]);
  useEffect(() => {
    read();
  }, [read]);
  const run = async (work) => {
    setBusy(true);
    setBad('');
    const r = await work();
    setBusy(false);
    if (!r?.ok) setBad(`That was not saved: ${r?.error || r?.reason || 'try again'}.`);
    else await read();
    return r;
  };
  const act = {
    pay: (c, amount, on, how) =>
      run(async () => {
        const r = await io.payCrew(c.id, amount, on);
        // How it was paid decides which form counts it (DR-2317). The pay is saved first and stands without it.
        if (r?.ok && io.sayHow) await io.sayHow(c.id, how);
        return r;
      }),
    change: (c, patch) => run(() => io.changeCrew(c.id, patch)),
    choose: async (c) => {
      const r = await run(() => io.changeCrew(c.id, { part: 'lead', ...partOf('lead').sees }));
      if (r?.ok) await onAssign(c);
    },
  };
  const known = workers.find((w) => w.key === f.who);
  const person = known ? { name: known.name, phone: known.phone, userId: known.userId } : { name: f.name.trim(), phone: f.phone, userId: null };
  const reach = Boolean(phoneLoginEmail(person.phone || ''));
  const add = async () => {
    const r = await run(() => io.addToJob({ requestId: request.id, ...person, part: f.part, sees: f.sees }));
    if (!r?.ok) return;
    if (f.part === 'lead') await onAssign({ ...person, user_id: person.userId });
    setAdding(false);
    setF({ who: '', name: '', phone: '', part: 'looking', sees: partOf('looking').sees });
    if (reach) go(smsHref(person.phone, crewText({ name: person.name, part: f.part, title: request.title, token: r.data?.token })));
  };
  const crew = state?.crew || [];
  return (
    <section className="mt-2 border-l-2 border-[#E8E4DC] pl-3" data-testid="job-crew">
      <h4 className="text-xs font-semibold text-[#2F5D50]">People on this job{crew.length ? ` (${crew.filter((c) => !c.ended_at).length})` : ''}</h4>
      {state && !state.ok && (
        <p role="alert" className="text-xs text-[#8C2F2F]">
          Who is on this job could not be read.{' '}
          <button type="button" className="underline min-h-[44px] focus:outline focus:outline-2" onClick={read}>
            Read again
          </button>
        </p>
      )}
      <ul>
        {crew.map((c) => (
          <Person key={c.id} c={c} title={request.title} busy={busy} act={act} canPay={canPay} />
        ))}
      </ul>
      {!adding ? (
        <button type="button" className={`${ghost} mt-1`} onClick={() => setAdding(true)}>
          Add someone, or ask someone to look
        </button>
      ) : (
        <div className="mt-1" data-testid="crew-add">
          {workers.length > 0 && (
            <label className="block text-xs text-[#5A5751] mb-2">
              Who
              <select className={field} value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })}>
                <option value="">Someone new</option>
                {workers.map((w) => (
                  <option key={w.key} value={w.key}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!known && (
            <>
              <label className="block text-xs text-[#5A5751] mb-2">
                Their name
                <input className={field} value={f.name} maxLength={120} onChange={(e) => setF({ ...f, name: e.target.value })} />
              </label>
              <label className="block text-xs text-[#5A5751] mb-2">
                Their cell phone
                <input className={field} type="tel" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
              </label>
              <p className="text-xs text-[#5A5751] mb-2">They need no login. The link opens this one job and nothing else in Poe Properties.</p>
            </>
          )}
          <label className="block text-xs text-[#5A5751] mb-2">
            What for
            <select className={field} value={f.part} onChange={(e) => setF({ ...f, part: e.target.value, sees: partOf(e.target.value).sees })}>
              {PARTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          {SEES.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-xs min-h-[44px] text-[#1A1815]">
              <input type="checkbox" checked={Boolean(f.sees[s.id])} onChange={(e) => setF({ ...f, sees: { ...f.sees, [s.id]: e.target.checked } })} />
              {s.label}
            </label>
          ))}
          <button type="button" className={`${primary} mr-2`} disabled={busy || !person.name} onClick={add}>
            {busy ? 'Saving…' : reach ? 'Add and text them the job' : 'Add them'}
          </button>
          <button type="button" className={ghost} onClick={() => setAdding(false)}>
            Cancel
          </button>
        </div>
      )}
      {bad && (
        <p role="alert" className="text-xs text-[#8C2F2F] mt-1">
          {bad}
        </p>
      )}
    </section>
  );
}
