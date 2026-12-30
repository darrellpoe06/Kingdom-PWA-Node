// =============================================================================
// MoneyLevelUp — what the homes have become, and what they can build (DR-2302)
// =============================================================================
// Lives in Money, Goals. It reads the same home records as Big Picture and Debt
// Freedom (data.inflows.rentals) and keeps only the family's own what-ifs, in
// data.moneyPlan.levelUp. Poe Properties points here and holds no second copy.
// =============================================================================
import React from 'react';
import { LEVEL_UP, levelUp } from '../../lib/level-up.js';
import { patchMoneyPlan } from '../../lib/money-plan.js';
import { fmt } from '../../lib/format.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const INPUT = `w-full min-h-[44px] px-2.5 rounded-lg border border-[#E8E4DC] bg-white text-[#1A1815] text-[0.875rem] ${FOCUS}`;
const CHOICES = [
  ['units', 'Homes in the new build'],
  ['costPerUnit', 'What each one costs to build ($)'],
  ['downPct', 'Down payment (%)'],
  ['borrowPct', 'Bank lends up to, on each home (%)'],
  ['rate', 'Rate on what we borrow (%)'],
  ['years', 'Years to pay it back'],
];
const howLong = (h) => {
  if (h.clear) return 'paid off';
  if (h.paidOffIn === null || !(h.paidOffIn > 0)) return 'payoff date needs the rate and the payment';
  const y = Math.floor(h.paidOffIn / 12);
  return `paid off in about ${y ? `${y} year${y === 1 ? '' : 's'}` : `${h.paidOffIn} months`}`;
};

export default function MoneyLevelUp({ money }) {
  const { data = {}, setData, setView } = money || {};
  const saved = (data.moneyPlan && data.moneyPlan.levelUp) || {};
  const choices = { ...LEVEL_UP, paidOff: [], ...saved };
  const u = levelUp((data.inflows && data.inflows.rentals) || [], choices);
  if (!u.homes.length) return null;
  const save = (patch) =>
    setData && setData((d) => ({ ...d, moneyPlan: patchMoneyPlan(d.moneyPlan, { levelUp: { ...((d.moneyPlan && d.moneyPlan.levelUp) || {}), ...patch } }) }));
  const facts = [
    ['Worth today', fmt(u.value)],
    ['Still owed', fmt(u.owed)],
    ['Ours', fmt(u.equity)],
    [`Could borrow today, at ${choices.borrowPct}%`, fmt(u.canBorrow)],
    ['Could borrow once every home is paid off', fmt(u.whenPaidOff)],
  ];
  return (
    <section data-testid="money-level-up" className="bg-white border border-[#E8E4DC] rounded-2xl p-4 space-y-3">
      <div>
        <h3 className="text-[1rem] font-semibold text-[#1A1815]">What our homes can build</h3>
        <p className="text-[0.875rem] text-[#5A5751]">
          Tenants pay the homes down. What is paid down becomes the down payment on the next build. This counts {u.known.length} of {u.homes.length} rental
          homes.
        </p>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 text-[0.875rem]">
        {facts.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 border-b border-[#E8E4DC] py-1.5">
            <dt className="text-[#5A5751]">{k}</dt>
            <dd className="text-[#1A1815] font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      {u.missing.length > 0 && (
        <div data-testid="level-up-missing" className="text-[0.875rem] text-[#1A1815]">
          <p className="font-semibold">Not counted yet, because we are missing:</p>
          <ul className="list-disc pl-5">
            {u.missing.map((h) => (
              <li key={h.id}>
                {h.name}: {h.missing.join(' and ')}
                {h.missing.includes('what is owed') && setData && (
                  <button type="button" className={`ml-2 underline min-h-[44px] ${FOCUS}`} onClick={() => save({ paidOff: [...choices.paidOff, h.id] })}>
                    Nothing is owed on it
                  </button>
                )}
              </li>
            ))}
          </ul>
          {setView && (
            <button type="button" className={`underline min-h-[44px] ${FOCUS}`} onClick={() => setView('rentals')}>
              Fill these in under Real Estate
            </button>
          )}
        </div>
      )}
      {u.known.length > 0 && (
        <ul className="text-[0.875rem]" data-testid="level-up-homes">
          {u.known.map((h) => (
            <li key={h.id} className="border-t border-[#E8E4DC] py-1.5">
              <span className="text-[#1A1815] font-semibold">{h.name}</span>
              <span className="text-[#5A5751]">
                {' '}
                ours {fmt(h.equity)}, could borrow {fmt(h.canBorrow)}, {howLong(h)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <fieldset>
        <legend className="text-[0.875rem] font-semibold text-[#1A1815] mb-1">The build</legend>
        <div className="grid grid-cols-2 gap-2">
          {CHOICES.map(([k, label]) => (
            <label key={k} className="block text-[0.75rem] text-[#5A5751]">
              {label}
              <input className={INPUT} inputMode="decimal" value={choices[k]} onChange={(e) => save({ [k]: e.target.value })} disabled={!setData} />
            </label>
          ))}
        </div>
      </fieldset>
      {!setData && (
        <a className={`underline inline-flex items-center min-h-[44px] text-[0.875rem] text-[#1A1815] ${FOCUS}`} href="/poetech-app/?view=books&sub=goals">
          Change these in PoeTech Money
        </a>
      )}
      {u.need === null ? (
        <p className="text-[0.875rem] text-[#5A5751]">Put in what each home costs to build, and this says how far along we are.</p>
      ) : (
        <div data-testid="level-up-answer" className="text-[0.9375rem] text-[#1A1815] space-y-1" role="status">
          <p>
            {choices.units} homes cost about {fmt(u.cost)}. The down payment is {fmt(u.need)}.
          </p>
          <p className="font-semibold">{u.gap > 0 ? `We are ${fmt(u.gap)} short today.` : 'What we could borrow today covers it.'}</p>
          {u.gap > 0 && (
            <p>
              {u.reachesWhenPaidOff
                ? 'Once every home here is paid off, it covers it.'
                : `Even with every home here paid off, it is ${fmt(u.need - u.whenPaidOff)} short at today’s values.`}
            </p>
          )}
        </div>
      )}
      {u.newPayment !== null && (
        <p className="text-[0.875rem] text-[#1A1815]" data-testid="level-up-payment">
          Borrowing it adds about {fmt(u.newPayment)} a month, due whether or not every tenant pays.
        </p>
      )}
      <p className="text-[0.75rem] text-[#5A5751]">
        These are your own what-ifs. A bank sets the real percent and rate, and may lend less on a rental than on your own home.
      </p>
    </section>
  );
}
