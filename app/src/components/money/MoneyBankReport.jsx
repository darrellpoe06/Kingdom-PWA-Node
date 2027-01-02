// What came in and what went out, for ONE bank account, read from the records the
// household has SAVED (so both of us see the same report on signing in). It reuses
// the upload card's summary (lib/books-activity-summary.js), so the numbers match
// what the upload showed. No category, budget, entity or account setup is needed;
// other accounts not being uploaded yet never hides it. It says so instead.
import React, { useMemo, useState } from 'react';
import { summarizeActivity } from '../../lib/books-activity-summary.js';
import { isBalanceAdjustment } from '../../lib/imported-view.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const SEL = `min-h-[36px] text-[0.8125rem] border border-[#E8E4DC] rounded-md bg-white text-[#1A1815] px-2 ${FOCUS}`;
const SERIF = { fontFamily: '"Fraunces", serif' };
const money = (n) => Math.abs(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sgn = (n) => `${n < 0 ? '\u2212' : n > 0 ? '+' : ''}${money(n)}`;
const day = (t) => String(t.date || t.postedDate || '').slice(0, 10);

function usable(t) {
  return t && day(t).length === 10 && Number.isFinite(Number(t.amount)) && Number(t.amount) !== 0 && !isBalanceAdjustment(t);
}

export function labelFor(account) {
  const bank = /chase/i.test((account && account.name) || '') ? 'Chase' : (account && account.name) || 'This account';
  return `${bank} only — partial household coverage`;
}

function Rows({ list, label }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[0.75rem] border-collapse">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="text-left text-[#5A5751]">
            <th scope="col" className="pr-2 py-1">
              Date
            </th>
            <th scope="col" className="pr-2">
              Bank description
            </th>
            <th scope="col" className="pr-2 text-right">
              In
            </th>
            <th scope="col" className="text-right">
              Out
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.i} className="border-t border-[#E8E4DC] align-top" data-testid="bank-report-row">
              <td className="pr-2 py-0.5 whitespace-nowrap">{r.date}</td>
              <td className="pr-2 break-words min-w-[9rem]">{r.description}</td>
              <td className="pr-2 text-right whitespace-nowrap text-[#5A6E3D]">{r.moneyIn ? money(r.moneyIn) : ''}</td>
              <td className="text-right whitespace-nowrap text-[#7A1F1F]">{r.moneyOut ? money(r.moneyOut) : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MoneyBankReport({ money: ctx }) {
  const { data = {} } = ctx || {};
  const accounts = data.accounts || [];
  const byAccount = useMemo(() => {
    const m = new Map();
    for (const t of data.transactions || []) {
      if (!usable(t) || !t.accountId) continue;
      if (!m.has(t.accountId)) m.set(t.accountId, []);
      m.get(t.accountId).push(t);
    }
    return m;
  }, [data.transactions]);
  const withRows = accounts.filter((a) => byAccount.has(a.id)).sort((a, b) => byAccount.get(b.id).length - byAccount.get(a.id).length);
  const [pickedAccount, setAccount] = useState(null);
  const [pickedMonth, setMonth] = useState(null);

  if (!withRows.length) {
    return (
      <section data-testid="bank-report" aria-labelledby="br-h" className="bg-white border border-[#E8E4DC] rounded-2xl p-4">
        <h2 id="br-h" className="text-lg text-[#1A1815]" style={SERIF}>
          What came in and what went out
        </h2>
        <p className="text-[0.8125rem] text-[#5A5751] mt-1" data-testid="bank-report-empty">
          No bank activity is saved yet. Upload a bank download and add it to the books, and the report appears here for both of us.
        </p>
      </section>
    );
  }
  const account = withRows.find((a) => a.id === pickedAccount) || withRows[0];
  const all = byAccount.get(account.id);
  const months = [...new Set(all.map((t) => day(t).slice(0, 7)))].sort();
  const month = months.includes(pickedMonth) ? pickedMonth : months[months.length - 1];
  const inMonth = all.filter((t) => day(t).startsWith(month));
  const a = summarizeActivity(inMonth.map((t) => ({ date: day(t), description: t.description || t.payee || t.name || '', amount: t.amount })));
  const regular = a.rows.filter((r) => !r.transfer);
  const transfers = a.rows.filter((r) => r.transfer);
  const label = labelFor(account);

  return (
    <section data-testid="bank-report" aria-labelledby="br-h" className="bg-white border border-[#E8E4DC] rounded-2xl p-4 sm:p-5 space-y-3">
      <div>
        <h2 id="br-h" className="text-lg text-[#1A1815]" style={SERIF}>
          What came in and what went out
        </h2>
        <p className="text-[0.8125rem] text-[#8B6F47] font-semibold" data-testid="bank-report-label">
          {label}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {withRows.length > 1 && (
          <select
            aria-label="Account"
            value={account.id}
            onChange={(e) => {
              setAccount(e.target.value);
              setMonth(null);
            }}
            className={SEL}
          >
            {withRows.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        )}
        <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className={SEL}>
          {months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <table className="text-[0.8125rem] w-full max-w-md" data-testid="bank-report-totals">
        <caption className="sr-only">Totals for the account and dates</caption>
        <tbody>
          <tr>
            <th scope="row" className="text-left font-normal pr-3 py-0.5 text-[#5A5751]">
              Account
            </th>
            <td>{account.name}</td>
          </tr>
          <tr>
            <th scope="row" className="text-left font-normal pr-3 py-0.5 text-[#5A5751]">
              Dates
            </th>
            <td data-testid="bank-report-dates">
              {a.from} to {a.to}
            </td>
          </tr>
          <tr>
            <th scope="row" className="text-left font-normal pr-3 py-0.5 text-[#5A5751]">
              Total money in
            </th>
            <td className="text-[#5A6E3D]" data-testid="bank-report-in">
              {money(a.regular.moneyIn)}
            </td>
          </tr>
          <tr>
            <th scope="row" className="text-left font-normal pr-3 py-0.5 text-[#5A5751]">
              Total money out
            </th>
            <td className="text-[#7A1F1F]" data-testid="bank-report-out">
              {money(a.regular.moneyOut)}
            </td>
          </tr>
          <tr className="border-t border-[#1A1815] font-semibold">
            <th scope="row" className="text-left pr-3 py-0.5">
              Difference
            </th>
            <td data-testid="bank-report-diff">{sgn(a.regular.net)}</td>
          </tr>
        </tbody>
      </table>
      <p className="text-[0.75rem] text-[#5A5751]" data-testid="bank-report-transfers">
        {`Transfers between accounts, kept apart and not counted above: ${transfers.length} row${transfers.length === 1 ? '' : 's'}, ${money(a.transfers.moneyIn)} in and ${money(a.transfers.moneyOut)} out.`}
      </p>
      <details data-testid="bank-report-list">
        <summary
          className={`cursor-pointer min-h-[36px] inline-flex items-center text-[0.8125rem] text-[#1A1815] ${FOCUS}`}
        >{`The transactions (${regular.length}): tap to open`}</summary>
        <Rows list={regular} label="Transactions, as the bank wrote them" />
      </details>
      {transfers.length > 0 && (
        <details data-testid="bank-report-transfer-list">
          <summary
            className={`cursor-pointer min-h-[36px] inline-flex items-center text-[0.8125rem] text-[#1A1815] ${FOCUS}`}
          >{`The transfers (${transfers.length}): tap to open`}</summary>
          <Rows list={transfers} label="Transfers between accounts, as the bank wrote them" />
        </details>
      )}
      <p className="text-[0.6875rem] text-[#5A5751]">
        Read from the records saved for the household, so Darrell and Christina see the same report. Accounts not uploaded yet are not in these totals.
      </p>
    </section>
  );
}
