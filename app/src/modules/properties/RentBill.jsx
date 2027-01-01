// =============================================================================
// RentBill: one month's rent, itemized, and the late fee's own settings (DR-2662, 0502)
// =============================================================================
// Darrell, 2027-01-01: "The latest day anyone can pay rent is on the 5th. After
// that, there's a late fee. Late fee is 10% of the rent, and that's also
// something that should be obviously itemized and broken down."
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import { billLines, billSaid, everyLeaseSaysIt, forgiveFee, loadBill, monthFrom, sayMonth, setLateFee, usd } from './rent-bill.js';

const IO = Object.freeze({ loadBill, setLateFee, everyLeaseSaysIt, forgiveFee });
const ring = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2F5D50]';
const button = `min-h-[44px] px-3 border border-[#1A1815] bg-white text-[#1A1815] text-sm disabled:opacity-50 ${ring}`;
const pick = `border border-[#E8E4DC] bg-white px-2 min-h-[44px] text-base ${ring}`;
const th = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'}`;
const thisMonth = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }).slice(0, 7);

export default function RentBill({ tenancy, ownerOf = null, again = 0, onDone = () => {}, io = IO }) {
  const [period, setPeriod] = useState(thisMonth);
  const [bill, setBill] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const read = useCallback(async () => {
    const r = await io.loadBill(tenancy.id, period);
    setBill(r.ok ? r.bill : false);
  }, [io, tenancy.id, period]);
  useEffect(() => {
    read();
  }, [read, again]);
  const act = async (go, word) => {
    setBusy(true);
    const r = await go();
    setBusy(false);
    setSaid(r.ok ? (typeof word === 'function' ? word(r.data) : word) : `Not saved: ${r.reason}.`);
    if (r.ok) {
      await read();
      onDone();
    }
  };
  if (bill === false)
    return (
      <p role="alert" className="text-sm text-[#8C2F2F] mb-3">
        This month&rsquo;s bill did not come.{' '}
        <button type="button" onClick={read} className={`underline min-h-[44px] ${ring}`}>
          Try again
        </button>
      </p>
    );
  if (!bill || !(bill.rent > 0)) return null;
  const now = { lastDay: Number(bill.last_on.slice(8, 10)), percent: Number(bill.percent), inLease: bill.in_lease };
  const save = (change, word) => act(() => io.setLateFee(tenancy.id, { ...now, ...change }), word);
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3 text-[#1A1815]" data-testid="rent-bill">
      <div className="flex items-center justify-between gap-2">
        <button type="button" aria-label="The month before" onClick={() => setPeriod(monthFrom(period, -1))} className={button}>
          &larr;
        </button>
        <h3 className="text-base font-semibold text-center">{sayMonth(period)}</h3>
        <button type="button" aria-label="The month after" onClick={() => setPeriod(monthFrom(period, 1))} className={button}>
          &rarr;
        </button>
      </div>
      <p className={`my-2 ${!bill.late && bill.left > 0 && bill.if_late > 0 ? 'text-base font-semibold border-l-4 border-[#B85838] pl-3' : 'text-sm'}`}>
        {billSaid(bill)}
      </p>
      {bill.mine && !bill.in_lease && !bill.late && bill.if_late > 0 && (
        <p className="text-sm text-[#5A5751] mb-2">They do not see the fee until you say their lease has it, below.</p>
      )}
      <dl>
        {billLines(bill).map((l) => (
          <div
            key={l.id}
            className={`flex justify-between gap-3 py-2 border-t border-[#E8E4DC] ${l.whole ? 'text-lg font-semibold' : 'text-sm'} ${l.id === 'fee' && !bill.forgiven ? 'text-[#8C2F2F] font-semibold' : ''}`}
          >
            <dt>
              {l.label}
              {l.waits && <span className="block font-normal text-[#5A5751]">Not on their bill until you say their lease has it.</span>}
            </dt>
            <dd className="whitespace-nowrap">{l.said || `${l.less && l.amount > 0 ? '−' : ''}${usd(l.amount)}`}</dd>
          </div>
        ))}
      </dl>
      {bill.mine && (bill.fee > 0 || bill.forgiven) && (
        <button
          type="button"
          disabled={busy}
          onClick={() => act(() => io.forgiveFee(tenancy.id, period, !bill.forgiven), bill.forgiven ? 'The fee is back on.' : 'Forgiven.')}
          className={`${button} mt-2`}
        >
          {bill.forgiven ? 'Put the fee back' : 'Forgive this month’s fee'}
        </button>
      )}
      {bill.mine && (
        <div className="border-t border-[#E8E4DC] mt-3 pt-3 text-sm" data-testid="late-fee-rule">
          <p className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2">
              Last day to pay:
              <select value={now.lastDay} disabled={busy} onChange={(e) => save({ lastDay: Number(e.target.value) }, 'Saved.')} className={pick}>
                {[...new Set([...Array.from({ length: 28 }, (_, i) => i + 1), now.lastDay])].map((d) => (
                  <option key={d} value={d}>
                    {th(d)}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-2">
              Late fee:
              <select value={now.percent} disabled={busy} onChange={(e) => save({ percent: Number(e.target.value) }, 'Saved.')} className={pick}>
                {[...new Set([...Array.from({ length: Number(bill.most) + 1 }, (_, i) => i), now.percent])].map((p) => (
                  <option key={p} value={p}>
                    {p === 0 ? 'None' : `${p}% of the rent (${usd((bill.rent * p) / 100)})`}
                  </option>
                ))}
              </select>
            </label>
          </p>
          {Number(bill.most) < 10 && (
            <p className="mt-1 text-[#5A5751]">This home is in Urbana. The city holds a late fee to 5% of the rent unless you can prove it costs you more.</p>
          )}
          <label className="flex items-center gap-2 min-h-[44px] mt-1">
            <input
              type="checkbox"
              checked={bill.in_lease}
              disabled={busy}
              onChange={(e) =>
                save({ inLease: e.target.checked }, e.target.checked ? 'Saved. The fee is on their bill when it applies.' : 'Saved. They are shown no fee.')
              }
              className={`h-5 w-5 ${ring}`}
            />
            Their lease says this
          </label>
          {ownerOf && !bill.in_lease && (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                act(
                  () => io.everyLeaseSaysIt(ownerOf),
                  (n) => `Saved for ${n} ${n === 1 ? 'home' : 'homes'}.`
                )
              }
              className={`${button} mt-1`}
            >
              Every tenant&rsquo;s lease says this
            </button>
          )}
        </div>
      )}
      {said && (
        <p role="status" className="text-sm mt-2">
          {said}
        </p>
      )}
    </section>
  );
}
