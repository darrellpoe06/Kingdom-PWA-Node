// Pay rent here, and see every step of it (DR-2321).
//
// Darrell, 2026-12-24: "Can we process the different options through the app?" and
// "can we keep records of the process etc?"
import React, { useEffect, useState } from 'react';
import { MAIN, PLAIN } from './NasShelf.jsx';
import ReportActions from '../../components/ReportActions.jsx';
import { HOW_SAID, loadOnlineRent, openPayPage, payHereMode, setPayHere, standsAt, stepSaid, usd } from './online-rent.js';

const IO = Object.freeze({ payHereMode, openPayPage, loadOnlineRent, setPayHere });
const time = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' });
const PRACTICE = 'Practice only. No real money moves, and nothing here counts as rent.';

/** The button beside the other ways to pay. Not there at all until the owner opens it. */
export function PayHere({ tenancyId, amount, period, restOn = null, note = '', ready = true, io = IO, go = (url) => window.location.assign(url) }) {
  const [mode, setMode] = useState(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let here = true;
    io.payHereMode(tenancyId).then((m) => here && setMode(m));
    return () => {
      here = false;
    };
  }, [tenancyId, io]);
  if (!mode) return null;
  const pay = async () => {
    setBusy(true);
    setSaid('');
    const r = await io.openPayPage({ tenancyId, amount, period, restOn, note });
    if (r.ok) return go(r.url);
    setBusy(false);
    setSaid(r.reason);
  };
  return (
    <div className="border-l-2 border-[#2F5D50] pl-3 my-3" data-testid="pay-here">
      {mode === 'practice' && <p className="text-sm font-semibold text-[#8C2F2F]">{PRACTICE}</p>}
      <button type="button" className={MAIN} disabled={busy || !ready || !(Number(amount) > 0)} data-testid="pay-here-go" onClick={pay}>
        {busy ? 'Opening the payment page…' : `Pay ${usd(Number(amount) * 100)} here now`}
      </button>
      <p className="text-sm text-[#5A5751] mt-1">
        Card, bank account, Cash App, Apple Pay or Google Pay, on Stripe&rsquo;s page. We never see your card or bank number. When it is paid, it is written
        down here by itself.
      </p>
      {said && (
        <p role="alert" className="text-sm text-[#8C2F2F]">
          {said}
        </p>
      )}
    </div>
  );
}

/** Every payment made here, step by step. The tenant sees theirs; the family sees the home's. */
export function PaymentRecord({ tenancyId = null, instanceId = null, landed = null, io = IO }) {
  const [r, setR] = useState(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let here = true;
    io.loadOnlineRent({ tenancyId, instanceId }).then((x) => here && setR(x));
    return () => {
      here = false;
    };
  }, [tenancyId, instanceId, io, again]);
  // Back from the payment page: Stripe's word follows within seconds.
  useEffect(() => {
    if (!landed || again >= 6) return undefined;
    const t = setTimeout(() => setAgain((n) => n + 1), 3000);
    return () => clearTimeout(t);
  }, [landed, again]);
  if (!r?.ok || !r.payments.length) return null;
  const mine = landed ? r.payments.find((p) => p.id === landed) : null;
  const rows = r.payments.flatMap((p) =>
    p.steps.map((s) => ({
      at: time(s.at),
      month: p.for_period,
      said: `${stepSaid(s)}${p.practice ? ' (practice)' : ''}`,
      how: HOW_SAID[s.how] || s.how || '',
      amount: s.amount_cents == null ? '' : s.amount_cents / 100,
      fee: s.fee_cents == null ? '' : s.fee_cents / 100,
      ref: s.provider_ref || '',
    }))
  );
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="payment-record">
      <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2">Paid in the app, step by step</h3>
      {mine && (
        <p role="status" className="text-[0.9375rem] font-semibold text-[#1A1815] mb-2" data-testid="landed">
          {usd(mine.amount_cents)} for {mine.for_period}: {standsAt(mine)}.
        </p>
      )}
      <ul>
        {r.payments.map((p) => (
          <li key={p.id} className="border-t border-[#E8E4DC] py-1">
            <details>
              <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">
                {usd(p.amount_cents)} for {p.for_period}
                {p.practice ? ', practice' : ''}: {standsAt(p)}
              </summary>
              <ol className="text-sm text-[#1A1815] pb-2">
                {p.steps.map((s) => (
                  <li key={s.id} className="py-1">
                    {time(s.at)}: {stepSaid(s)}
                    {s.how ? ` by ${HOW_SAID[s.how] || s.how}` : ''}
                    {s.amount_cents != null ? `, ${usd(s.amount_cents)}` : ''}
                    {s.fee_cents != null ? `, fee ${usd(s.fee_cents)}` : ''}.{s.said ? ` ${s.said}.` : ''}
                    {s.provider_ref ? <span className="block text-[0.8125rem] text-[#5A5751] break-all">Receipt {s.provider_ref}</span> : null}
                  </li>
                ))}
              </ol>
            </details>
          </li>
        ))}
      </ul>
      <ReportActions
        label="Keep a copy"
        filenameBase="paid-in-the-app"
        buildModel={() => ({
          title: 'Paid in the app, step by step',
          subtitle: 'Each step as the payment company said it. Nobody can change one.',
          meta: [],
          columns: [
            { key: 'at', label: 'When' },
            { key: 'month', label: 'For' },
            { key: 'said', label: 'What happened' },
            { key: 'how', label: 'How' },
            { key: 'amount', label: 'Amount', type: 'money', align: 'right' },
            { key: 'fee', label: 'Fee', type: 'money', align: 'right' },
            { key: 'ref', label: 'Receipt' },
          ],
          groups: [{ label: 'Payments', rows }],
        })}
      />
    </section>
  );
}

/** The owner's switch. It says what is true about the money before it is pressed. */
export function PayHereSwitch({ instanceId, on = false, get = fetch, io = IO }) {
  const [is, setIs] = useState(on);
  const [mode, setMode] = useState(undefined);
  const [said, setSaid] = useState('');
  useEffect(() => setIs(on), [on]);
  useEffect(() => {
    let here = true;
    Promise.resolve()
      .then(() => get('/api/rent-checkout'))
      .then((r) => r.json())
      .then(
        (j) => here && setMode(j.mode || null),
        () => here && setMode(null)
      );
    return () => {
      here = false;
    };
  }, [get]);
  return (
    <div className="border-t border-[#E8E4DC] mt-3 pt-3" data-testid="pay-here-switch">
      <p className="text-sm font-semibold text-[#1A1815]">Let tenants pay rent in the app</p>
      <p className="text-sm text-[#5A5751]">
        {mode === undefined
          ? 'Checking…'
          : mode === 'live'
            ? 'Stripe is connected for real money. Stripe takes its fee out of each payment.'
            : mode === 'practice'
              ? PRACTICE
              : 'Stripe is not connected yet, so tenants see nothing here even when this is on. The other ways to pay work as they do now.'}
      </p>
      <button
        type="button"
        className={`${PLAIN} mt-1`}
        aria-pressed={is}
        onClick={async () => {
          const r = await io.setPayHere(instanceId, !is);
          if (r.ok) setIs(!is);
          setSaid(r.ok ? (is ? 'Off. Tenants no longer see it.' : 'On.') : `Not saved: ${r.reason}.`);
        }}
      >
        {is ? 'It is on. Turn it off' : 'It is off. Turn it on'}
      </button>
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
    </div>
  );
}
