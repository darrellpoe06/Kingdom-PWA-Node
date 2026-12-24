// =============================================================================
// level-up — what the homes have become, and what that can build (DR-2302)
// =============================================================================
// Darrell, 2026-12-24: "Equity and investment is where the wealth comes from...
// tenants pay off $100000 in 10 years... we borrow against it 80% for a
// down-payment on a 30 unit new build... and that is the goal of these
// properties." And: "PoeTech has our money tab... integration should be obvious
// and not undermine the other space."
//
// One calculation over the home records Money already reads (data.inflows
// .rentals). A home with no value or loan on record is named as missing, never
// counted as zero. The family's own home is not part of it. A bank sets the real
// percent and rate; these are the family's own what-ifs, never advice.
// =============================================================================
import { isPersonalProp } from './rental-portfolio.js';
import { payoffWith } from './debt-history.js';

export const LEVEL_UP = Object.freeze({ borrowPct: 80, units: 30, costPerUnit: '', downPct: 20, rate: '', years: 20 });
const n = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));
const pctOf = (v, pct) => Math.round((v * (n(pct) || 0)) / 100);

/** The payment that clears `loan` in `years` at `rate` percent. */
export function monthlyPayment(loan, rate, years) {
  const [p, r, m] = [n(loan), n(rate), (n(years) || 0) * 12];
  if (!(p > 0) || r === null || r < 0 || !(m > 0)) return null;
  const i = r / 1200;
  return Math.round(i === 0 ? p / m : (p * i) / (1 - (1 + i) ** -m));
}

/** One home: what it is worth, what is owed, and what a bank might lend against the rest. */
export function homeEquity(r, { borrowPct = LEVEL_UP.borrowPct, paidOff = [] } = {}) {
  const value = n(r?.estimatedValue) || n(r?.market?.marketValue) || 0;
  const owed = n(r?.mortgage?.balance) || 0;
  const clear = !(owed > 0) && paidOff.includes(r?.id);
  const missing = [value > 0 ? null : 'what it is worth', owed > 0 || clear ? null : 'what is owed'].filter(Boolean);
  return {
    id: r?.id,
    name: r?.name || r?.address || 'A home',
    value,
    owed,
    clear,
    missing,
    equity: missing.length ? null : value - owed,
    canBorrow: missing.length ? null : Math.max(0, pctOf(value, borrowPct) - owed),
    paidOffIn: owed > 0 ? payoffWith(owed, r?.mortgage?.monthlyPI, r?.mortgage?.rate).months : 0,
  };
}

/** Every rental home together, against the build. */
export function levelUp(rentals = [], choices = {}) {
  const c = { ...LEVEL_UP, paidOff: [], ...choices };
  const homes = (rentals || []).filter((r) => r && !isPersonalProp(r)).map((r) => homeEquity(r, c));
  const known = homes.filter((h) => !h.missing.length);
  const sum = (k) => known.reduce((t, h) => t + h[k], 0);
  const cost = n(c.units) > 0 && n(c.costPerUnit) > 0 ? Math.round(n(c.units) * n(c.costPerUnit)) : null;
  const need = cost !== null && n(c.downPct) !== null ? pctOf(cost, c.downPct) : null;
  const canBorrow = sum('canBorrow');
  // Every home paid off: the most they could bring at today's values.
  const whenPaidOff = known.reduce((t, h) => t + pctOf(h.value, c.borrowPct), 0);
  return {
    homes,
    known,
    missing: homes.filter((h) => h.missing.length),
    value: sum('value'),
    owed: sum('owed'),
    equity: sum('equity'),
    canBorrow,
    whenPaidOff,
    cost,
    need,
    gap: need === null ? null : Math.max(0, need - canBorrow),
    reachesWhenPaidOff: need === null ? null : whenPaidOff >= need,
    newPayment: monthlyPayment(need === null ? canBorrow : Math.min(canBorrow, need), c.rate, c.years),
  };
}
