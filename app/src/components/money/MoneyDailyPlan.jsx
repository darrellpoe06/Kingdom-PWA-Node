// MoneyDailyPlan — the day-by-day payment plan (DR-1884). Reads
// lib/daily-payment-plan.js, which reads the Safe to Spend engine's own
// timeline: no balance arithmetic happens here. Every day is listed (empty days
// too), each payment with its account and confirmed/estimate tag, and the
// balance after the day. Moves are proposals only.
import React, { useMemo, useState } from 'react';
import { dailyPaymentPlan } from '../../lib/daily-payment-plan.js';
import { moneySettings } from '../../lib/money-plan.js';
import { fmt } from '../../lib/format.js';

const CARD = 'bg-white border border-[#E8E4DC] rounded-2xl p-4 sm:p-5';
const EYEBROW = 'text-[0.5625rem] uppercase tracking-[0.2em] text-[#5A5751] font-semibold';
const SERIF = { fontFamily: '"Fraunces", serif' };
const CHIP =
  'min-h-[36px] px-3 py-1.5 text-[0.75rem] rounded-full border transition-colors focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const ON = 'poe-selected bg-[#1A1815] text-white border-[#1A1815]';
const OFF = 'bg-white text-[#5A5751] border-[#E8E4DC] hover:bg-[#FAF8F4] hover:text-[#1A1815]';
const SPANS = [
  [30, '30 days'],
  [60, '60 days'],
  [90, '90 days'],
];

export default function MoneyDailyPlan({ money }) {
  const { data = {}, currentDate, visibleEntities = null } = money || {};
  const cd = useMemo(() => (currentDate instanceof Date ? currentDate : new Date()), [currentDate]);
  const settings = moneySettings(data);
  const [days, setDays] = useState(30);
  const [mode, setMode] = useState('days');
  const [hideEmpty, setHideEmpty] = useState(false);
  const plan = useMemo(() => dailyPaymentPlan(data, { currentDate: cd, days, settings, visibleEntities }), [data, cd, days, settings, visibleEntities]);

  if (plan.status === 'unavailable') {
    return (
      <section data-testid="daily-plan" className={CARD}>
        <p className="text-[0.8125rem] text-[#5A5751]" data-testid="daily-plan-unavailable">
          Unavailable: {plan.reasons[0]}
        </p>
      </section>
    );
  }
  const rows = hideEmpty ? plan.rows.filter((r) => r.items.length) : plan.rows;
  return (
    <section data-testid="daily-plan" className="space-y-3">
      <div className={CARD}>
        <h3 className={EYEBROW}>
          Day by day <span aria-hidden="true">·</span> every payment, every day
        </h3>
        <p className="mt-2 text-[0.8125rem] text-[#5A5751] leading-relaxed" data-testid="daily-plan-status">
          {plan.status === 'unverified' ? <strong className="text-[#1A1815]">Unverified. </strong> : null}
          Lowest projected balance{' '}
          <strong className="text-[#1A1815]" style={SERIF}>
            {fmt(plan.lowest.balance)}
          </strong>{' '}
          on {plan.lowest.date}.{plan.overdraftDate ? ` A pocket goes below zero on ${plan.overdraftDate}.` : ' No pocket goes below zero in this window.'}{' '}
          Projected only, never "paid". Each entity is walked on its own.
        </p>
        {plan.reasons.length > 0 && (
          <ul className="mt-2 list-disc pl-5 text-[0.75rem] text-[#5A5751]">
            {plan.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Plan window and layout">
          {SPANS.map(([n, l]) => (
            <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={`${CHIP} ${days === n ? ON : OFF}`}>
              {l}
            </button>
          ))}
          <button
            type="button"
            data-testid="daily-plan-mode-days"
            aria-pressed={mode === 'days'}
            onClick={() => setMode('days')}
            className={`${CHIP} ${mode === 'days' ? ON : OFF}`}
          >
            Days
          </button>
          <button
            type="button"
            data-testid="daily-plan-mode-weeks"
            aria-pressed={mode === 'weeks'}
            onClick={() => setMode('weeks')}
            className={`${CHIP} ${mode === 'weeks' ? ON : OFF}`}
          >
            Weeks
          </button>
          <button
            type="button"
            data-testid="daily-plan-mode-months"
            aria-pressed={mode === 'months'}
            onClick={() => setMode('months')}
            className={`${CHIP} ${mode === 'months' ? ON : OFF}`}
          >
            Months
          </button>
          {mode === 'days' && (
            <button type="button" aria-pressed={hideEmpty} onClick={() => setHideEmpty((v) => !v)} className={`${CHIP} ${hideEmpty ? ON : OFF}`}>
              Hide empty days
            </button>
          )}
        </div>
      </div>

      {plan.moves.length > 0 && (
        <div className={CARD} data-testid="daily-plan-moves">
          <h3 className={EYEBROW}>
            Payments you could move <span aria-hidden="true">·</span> proposal only
          </h3>
          {plan.moves.map((m) => (
            <div key={m.pocket} className="mt-2 text-[0.8125rem] text-[#1A1815]">
              <p>
                <strong>{m.pocket}</strong> reaches {fmt(m.lowBalance)} on {m.lowDate} against a {fmt(m.cushion)} cushion (short {fmt(m.shortfall)}
                {m.overdraft ? ', below zero' : ''}).
              </p>
              {m.payments.length ? (
                <ul className="mt-1 list-disc pl-5 text-[#5A5751]">
                  {m.payments.map((p) => (
                    <li key={`${p.label}:${p.originalDate}`}>
                      {p.label} {fmt(p.amount)}, due {p.originalDate}
                      {m.proposedDate ? `, could move to ${m.proposedDate} (after ${m.incomeAnchor.label})` : ', no confirmed income on file to move it to'}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[#5A5751]">No movable payment (mortgages are never moved). Needs a decision from you.</p>
              )}
              <p className="mt-1 text-[0.75rem] text-[#5A5751]">
                {m.fullyCovered ? 'Moving these covers the shortfall.' : 'Moving these does not fully cover the shortfall.'} {m.note}
              </p>
            </div>
          ))}
        </div>
      )}

      {mode === 'days' && (
        <div className={CARD}>
          <ul className="divide-y divide-[#E8E4DC]" data-testid="daily-plan-days">
            {rows.map((r) => (
              <li key={r.date} className="py-2 text-[0.8125rem]" data-testid="daily-plan-day">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="w-[7rem] shrink-0 text-[#1A1815]">
                    {r.weekday} {r.date}
                  </span>
                  <span className="flex-1 text-[#5A5751]">
                    in {fmt(r.in)} · out {fmt(r.out)}
                    {r.accrued ? ` (incl. ${fmt(r.accrued)} set aside)` : ''}
                  </span>
                  <span className="shrink-0 text-[#1A1815]" style={SERIF}>
                    {fmt(r.balance)}
                  </span>
                </div>
                {(r.overdraft || r.belowCushion) && (
                  <p className="text-[0.75rem] text-[#991B1B]">
                    {r.overdraft ? 'Below zero' : 'Below the cushion'}:{' '}
                    {r.pockets
                      .filter((p) => p.cash < p.cushion)
                      .map((p) => `${p.label} ${fmt(p.cash)}`)
                      .join(', ')}
                  </p>
                )}
                {r.items.length === 0 ? (
                  <p className="text-[0.75rem] text-[#5A5751]">No payments or deposits.</p>
                ) : (
                  <ul className="mt-1 space-y-0.5">
                    {r.items.map((it, i) => (
                      <li key={`${it.label}:${i}`} className="flex flex-wrap gap-2 text-[0.75rem] text-[#5A5751]">
                        <span className="flex-1 text-[#1A1815]">{it.label}</span>
                        <span>{it.accountName}</span>
                        <span>{it.estimate ? 'estimate' : 'confirmed'}</span>
                        <span className="text-[#1A1815]">
                          {it.amount > 0 ? '+' : '−'}
                          {fmt(Math.abs(it.amount))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {mode !== 'days' && (
        <div className={CARD}>
          <ul className="divide-y divide-[#E8E4DC]" data-testid={`daily-plan-${mode}`}>
            {(mode === 'weeks' ? plan.weeks : plan.months).map((b) => (
              <li key={b.key} className="py-2 flex flex-wrap items-baseline gap-2 text-[0.8125rem]">
                <span className="w-[9rem] shrink-0 text-[#1A1815]">{b.label}</span>
                <span className="flex-1 text-[#5A5751]">
                  in {fmt(b.in)} · out {fmt(b.out)} · lowest {fmt(b.lowest)}
                </span>
                <span className="shrink-0 text-[#1A1815]" style={SERIF}>
                  {fmt(b.endBalance)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
