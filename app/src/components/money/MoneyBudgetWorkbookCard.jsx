// The household's budget workbook, read on this device, shown for ONE approval.
// Nothing is saved until "Approve this budget"; then the planned amounts (and the
// workbook's own debt list) go into the household's shared plan, so both of us see
// the same numbers. Business lines stay apart. Unclear lines stay out until chosen.
import React, { useEffect, useMemo, useState } from 'react';
import { fmt } from '../../lib/format.js';
import { planFromBudget } from '../../lib/budget-workbook.js';
import { loadBudgetProposal, clearBudgetProposal } from '../../lib/budget-proposal-handoff.js';
import { budgetSettings, withPlan, withPlanGaps, withWorkbookDebts } from '../../lib/household-budget.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const BTN = `min-h-[44px] px-4 text-[0.75rem] uppercase tracking-wider rounded-full border-2 border-[#1A1815] bg-[#1A1815] text-white hover:bg-[#B85838] hover:border-[#B85838] ${FOCUS}`;
const SEL = `min-h-[36px] text-[0.8125rem] border border-[#E8E4DC] rounded-md bg-white text-[#1A1815] px-2 ${FOCUS}`;
const money = (n) => (n == null ? '—' : fmt(n));
const CHOICES = [
  ['income', 'Household income'],
  ['necessities', 'Necessity'],
  ['discretionary', 'Could live without'],
  ['giving', 'Giving'],
  ['business', 'Business (kept apart)'],
  ['review', 'Decide later (left out)'],
];

export default function MoneyBudgetWorkbookCard({ data, setData }) {
  const [prop, setProp] = useState(null);
  const [choices, setChoices] = useState({});
  const [done, setDone] = useState(false);
  useEffect(() => {
    setProp(loadBudgetProposal());
  }, []);
  const plan = useMemo(() => (prop ? planFromBudget(prop.parsed, choices) : null), [prop, choices]);
  if (!prop || !plan) return null;
  const settings = budgetSettings(data);
  const months = Object.keys(plan.months).sort();
  const fresh = months.filter((k) => !(settings.plans && settings.plans[k]));
  const first = plan.months[months[0]];

  const approve = () => {
    const toWrite = fresh.map((k) => [k, plan.months[k]]);
    setData &&
      setData((d) => {
        let mp = toWrite.reduce((acc, [k, p]) => withPlan(acc, { month: k, plan: p, who: 'household' }), d.moneyPlan);
        if (prop.parsed.debts.length) mp = withWorkbookDebts(mp, { list: prop.parsed.debts, source: prop.name, who: 'household' });
        mp = withPlanGaps(mp, { items: plan.left, who: 'household' });
        return { ...d, moneyPlan: mp };
      });
    clearBudgetProposal();
    setDone(true);
    setProp(null);
  };

  return (
    <div data-testid="hb-workbook" className="rounded-xl border border-[#C9A227] bg-[#FBF7EC] p-3 text-[0.8125rem] text-[#1A1815] space-y-3">
      <strong>{`Budget read from "${prop.name || 'your workbook'}" — one approval.`}</strong>
      <p>
        {`Planned amounts for ${months.length} months of ${plan.year} are ready. A normal month, as the workbook plans it: money in ${money(first.income)}, necessities ${money(first.necessities)} (debt payments ${money(first.debtPayments)} are inside that, not added again), could live without ${money(first.discretionary)}, giving ${money(first.giving)}. No savings plan is in the workbook, so savings stays "not set".`}
      </p>
      <p data-testid="hb-workbook-apart">
        {`Kept apart, not household: Poe Properties plans ${money(plan.apart.properties.in)} in and ${money(plan.apart.properties.out)} out; TLC plans ${money(plan.apart.practice.in)} in and ${money(plan.apart.practice.out)} out. Money those businesses hand to the household counts once, when it arrives as a matched transfer.`}
      </p>
      {plan.debtTotals.count > 0 && (
        <p data-testid="hb-workbook-debts">
          {`The workbook's debt list: ${plan.debtTotals.count} accounts, opening balances ${money(plan.debtTotals.opening)}, regular payments ${money(plan.debtTotals.regular)} a month. The workbook calls these estimates to check, so they are shown apart from the debt your records prove.`}
        </p>
      )}
      {plan.left.length > 0 && (
        <div data-testid="hb-workbook-left">
          <p>{`${plan.left.length} lines (${money(plan.leftTotal)} a month) are unclear. If you approve before placing them, they stay out and every month says INCOMPLETE, because planned amounts run short by that much:`}</p>
          <ul className="mt-1 space-y-1">
            {plan.left.map((l) => (
              <li key={l.label} className="flex flex-wrap items-center gap-2">
                <span className="flex-1 min-w-[8rem]">{`${l.label} · ${money(l.monthly)}`}</span>
                <select
                  aria-label={`Where ${l.label} belongs`}
                  value={choices[l.label] || 'review'}
                  onChange={(e) => setChoices((c) => ({ ...c, [l.label]: e.target.value }))}
                  className={SEL}
                >
                  {CHOICES.map(([v, t]) => (
                    <option key={v} value={v}>
                      {t}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </div>
      )}
      <details data-testid="hb-workbook-lines">
        <summary className={`cursor-pointer min-h-[36px] inline-flex items-center ${FOCUS}`}>Every line and where it counts</summary>
        <table className="w-full text-[0.75rem] mt-2">
          <thead>
            <tr>
              <th scope="col" className="text-left">
                Line
              </th>
              <th scope="col" className="text-left">
                Workbook section
              </th>
              <th scope="col" className="text-right">
                A month
              </th>
              <th scope="col" className="text-left">
                Counts as
              </th>
            </tr>
          </thead>
          <tbody>
            {plan.lines.map((l) => (
              <tr key={`${l.section}-${l.label}`}>
                <td>{l.label}</td>
                <td>{l.section}</td>
                <td className="text-right">{money(l.monthly)}</td>
                <td>{l.bucket === 'debt' ? 'Necessity (debt payment)' : (CHOICES.find(([v]) => v === l.bucket) || [0, l.bucket])[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p>
        {fresh.length < months.length ? `${months.length - fresh.length} months already have your own plan and are not changed. ` : ''}Balances and rates in the
        workbook are its own estimates; nothing here changes your bank records.
      </p>
      <button type="button" data-testid="hb-workbook-approve" onClick={approve} disabled={fresh.length === 0 && !prop.parsed.debts.length} className={BTN}>
        Approve this budget
      </button>
      {done && <span role="status">Saved to the household plan.</span>}
    </div>
  );
}
