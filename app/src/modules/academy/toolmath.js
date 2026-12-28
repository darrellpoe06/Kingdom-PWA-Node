// The arithmetic behind the thirteen tools. Pure, so every figure is testable. Figures the reader may
// disagree with (a percent limit, a rule of thumb) are inputs they can change, never hidden constants.
export const LIMIT_MONTHS = 600;
export const num = (v) => {
  const n = Number(String(v ?? '').replace(/[$,%\s]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** Monthly payment on a level loan. */
export const payment = (principal, annualPct, years) => {
  const n = Math.round(years * 12);
  const r = annualPct / 1200;
  if (!(principal > 0) || !(n > 0)) return 0;
  return r === 0 ? principal / n : (principal * r) / (1 - (1 + r) ** -n);
};

/** The loan a monthly payment carries. */
export const principalFor = (monthly, annualPct, years) => {
  const n = Math.round(years * 12);
  const r = annualPct / 1200;
  if (!(monthly > 0) || !(n > 0)) return 0;
  return r === 0 ? monthly * n : (monthly * (1 - (1 + r) ** -n)) / r;
};

/** Months and interest to clear one loan at a fixed monthly amount; months is null if it never clears. */
export function payoff(balance, annualPct, monthly) {
  const r = annualPct / 1200;
  let left = balance;
  let interest = 0;
  for (let m = 1; m <= LIMIT_MONTHS; m += 1) {
    const charge = left * r;
    interest += charge;
    left = left + charge - monthly;
    if (left <= 0.005) return { months: m, interest };
  }
  return { months: null, interest };
}

/** Lines of "name, number, number…". Lines without a name and a first number are skipped. */
export const lines = (text) =>
  String(text || '')
    .split('\n')
    // "Card, 2,500, 24" is split at comma-space, so a thousands comma stays inside its number.
    .map((l) => l.split(/,\s/.test(l) ? /,\s+|;/ : /[,;]/).map((p) => p.trim()))
    .filter(([name, first]) => name && num(first) > 0)
    .map(([name, ...rest]) => ({ name, values: rest.map(num) }));

/**
 * Snowball (smallest balance first) or avalanche (highest rate first). The total paid each month stays
 * the same, so a cleared debt's minimum rolls on to the next one.
 */
export function payDown(debts, extra, order) {
  const list = debts.map((d) => ({ ...d, left: d.balance }));
  const rank = order === 'avalanche' ? (a, b) => b.rate - a.rate || a.left - b.left : (a, b) => a.left - b.left || b.rate - a.rate;
  const budget = list.reduce((s, d) => s + d.minimum, 0) + extra;
  let interest = 0;
  for (let m = 1; m <= LIMIT_MONTHS; m += 1) {
    let cash = budget;
    for (const d of list) {
      if (d.left <= 0) continue;
      const charge = (d.left * d.rate) / 1200;
      interest += charge;
      d.left += charge;
    }
    for (const d of list) {
      const paid = Math.min(d.minimum, Math.max(d.left, 0), cash);
      d.left -= paid;
      cash -= paid;
    }
    for (const d of list.filter((x) => x.left > 0).sort(rank)) {
      const paid = Math.min(cash, d.left);
      d.left -= paid;
      cash -= paid;
    }
    if (list.every((d) => d.left <= 0.005)) return { months: m, interest };
  }
  return { months: null, interest };
}
