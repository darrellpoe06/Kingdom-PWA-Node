// =============================================================================
// household-budget — one month of the household's money, in six answers
// =============================================================================
// Darrell and Christina, 2026-12-28: "How much came into our household, how
// much went toward necessities, how much toward things we could live without,
// how much did we save, how much did we give, how much debt do we owe."
//
// This reads the books that already exist (data.accounts, data.transactions,
// data.entities, data.categoryRules, the balance checkpoints) and adds NO new
// kind of record. The only thing it keeps is the household's own choices, in
// data.moneyPlan.budget, which rides the existing family snapshot row
// (family_snapshots, one row per household, readable and writable only by a
// signed-in member of that household).
//
// THE RULES, each one a test (household-budget.test.js):
//   · Personal, Poe Properties and TLC stay apart: only accounts that belong to
//     a personal/joint entity are the household. A business account's rows are
//     never counted here; money that moves between the two is shown as its own
//     line (a business contribution), once.
//   · Money held for someone else, and an account marked "not ours", never enter.
//   · A transfer is never income or spending. A transfer INTO a savings account
//     is a savings contribution, counted once, from the savings account's side;
//     a transfer OUT of it is a withdrawal. Net savings = contributions − withdrawals.
//     The reserve goal is a goal, never existing savings.
//   · Giving (tithes, charitable) is its own line, not a necessity or a want.
//   · A debt payment is a necessity, counted once; the "of which debt payments"
//     line is a part of Necessities, never added again.
//   · A row nobody has classified is shown as UNCLASSIFIED, never guessed into a
//     bucket. A total with anything unclassified, unmatched or uncovered says so.
//   · Planned amounts are the household's own typed or approved figures; with
//     none set the plan says "not set", never zero.
// Pure: no React, no storage, no network.
// =============================================================================
import { isTransferTxn, isBalanceAdjustment, balanceCheckpoint } from './imported-view.js';
import { isHeldForOthers } from './held-for-others.js';
import { payeeKey } from './categorize.js';
import { deriveAccountBalances } from './financial-engineering.js';

export const BUCKETS = ['income', 'necessities', 'discretionary', 'savings', 'giving'];
export const BUCKET_LABEL = {
  income: 'Came in',
  necessities: 'Necessities',
  discretionary: 'Could live without',
  savings: 'Saved',
  giving: 'Given',
};
// What each category means for the household until the household says otherwise.
// 'review' is "do not guess": it lands in Unclassified.
export const DEFAULT_BUCKET = {
  salary: 'income',
  groceries: 'necessities',
  fuel: 'necessities',
  utilities: 'necessities',
  medical: 'necessities',
  vehicle: 'necessities',
  household: 'necessities',
  insurance: 'necessities',
  'debt-payment': 'necessities',
  dining: 'discretionary',
  subscription: 'discretionary',
  tithes: 'giving',
  charitable: 'giving',
  'rental-income': 'review',
  business: 'review',
  professional: 'review',
  other: 'review',
};
const PAIR_DAYS = 5;
const STALE_DAYS = 7;
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const day = (t) => String((t && t.date) || '').slice(0, 10);
const dayNum = (s) => Date.parse(`${s}T00:00:00Z`) / 86400000;
const monthOf = (d) => String(d || '').slice(0, 7);

export function emptyBudget() {
  return { v: 1, updatedAt: null, approvedBy: null, plans: {}, defaultPlan: null, categoryBuckets: {}, accountScope: {}, reserveGoal: null };
}
export function budgetSettings(data) {
  const b = (data && data.moneyPlan && data.moneyPlan.budget) || {};
  return { ...emptyBudget(), ...b };
}
/** The plan for a month: that month's own figures, else the household's default, else none. */
export function planFor(settings, month) {
  const own = settings.plans && settings.plans[month];
  const p = own || settings.defaultPlan || null;
  if (!p) return { set: false, source: 'none' };
  const out = { set: true, source: own ? 'month' : 'default' };
  for (const k of BUCKETS) out[k] = p[k] == null || p[k] === '' ? null : round2(p[k]);
  return out;
}
/** Write one month's plan (or the default) into a moneyPlan, returning the new moneyPlan. */
export function withPlan(moneyPlan, { month = null, plan, who = null, now = new Date().toISOString() }) {
  const mp = moneyPlan || {};
  const b = { ...emptyBudget(), ...(mp.budget || {}) };
  const clean = {};
  for (const k of BUCKETS) clean[k] = plan[k] == null || plan[k] === '' ? null : round2(plan[k]);
  if (month) b.plans = { ...b.plans, [month]: clean };
  else b.defaultPlan = clean;
  b.updatedAt = now;
  b.approvedBy = who || b.approvedBy;
  return { ...mp, budget: b, updatedAt: now };
}

/** Record the workbook lines the household has not placed yet, so every month says its plan is short by them. An empty list clears it. */
export function withPlanGaps(moneyPlan, { items, who = null, now = new Date().toISOString() }) {
  const mp = moneyPlan || {};
  const b = { ...emptyBudget(), ...(mp.budget || {}) };
  b.planGaps = { items: items.map((i) => ({ label: i.label, monthly: i.monthly })), savedAt: now };
  b.updatedAt = now;
  b.approvedBy = who || b.approvedBy;
  return { ...mp, budget: b, updatedAt: now };
}

/** Keep the workbook's own debt list with the plan (its estimates, labelled as such); it is never added to the ledger's debts. */
export function withWorkbookDebts(moneyPlan, { list, source = '', who = null, now = new Date().toISOString() }) {
  const mp = moneyPlan || {};
  const b = { ...emptyBudget(), ...(mp.budget || {}) };
  b.debtList = { items: list.map((d) => ({ label: d.label, opening: d.opening, rate: d.rate, regular: d.regular })), source, savedAt: now };
  b.updatedAt = now;
  b.approvedBy = who || b.approvedBy;
  return { ...mp, budget: b, updatedAt: now };
}

// Which entity type an account belongs to: 'household' | 'business' | 'excluded' | 'unknown'.
export function accountScopeOf(account, entities, settings) {
  const chosen = settings.accountScope && settings.accountScope[account.id];
  if (chosen === 'household' || chosen === 'business' || chosen === 'excluded') return chosen;
  if (account.notHousehold === true || account.excluded === true) return 'excluded';
  const e = (entities || []).find((x) => x.id === account.entityId);
  if (!e) return 'unknown';
  return e.type === 'personal' || e.type === 'joint' ? 'household' : 'business';
}

// Pair transfer legs: opposite signs, same cents, different accounts, within PAIR_DAYS.
function pairTransfers(legs) {
  const pos = legs.filter((t) => Number(t.amount) > 0).sort((a, b) => day(a).localeCompare(day(b)));
  const neg = legs.filter((t) => Number(t.amount) < 0).sort((a, b) => day(a).localeCompare(day(b)));
  const used = new Set();
  const pairs = new Map();
  for (const p of pos) {
    const m = neg.find(
      (n) =>
        !used.has(n.id) &&
        n.accountId !== p.accountId &&
        Math.abs(round2(-n.amount) - round2(p.amount)) < 0.005 &&
        Math.abs(dayNum(day(n)) - dayNum(day(p))) <= PAIR_DAYS
    );
    if (m) {
      used.add(m.id);
      pairs.set(p.id, m);
      pairs.set(m.id, p);
    }
  }
  return pairs;
}

/**
 * One month of the household.
 * @param data  the books ({ accounts, transactions, entities, categoryRules, moneyPlan, meta })
 * @param opts  { month: 'YYYY-MM', debts: derivedDebts, currentDate }
 */
export function householdMonth(data, { month, debts = [], currentDate = new Date() } = {}) {
  const settings = budgetSettings(data);
  const entities = data.entities || [];
  const accounts = data.accounts || [];
  const acctById = new Map(accounts.map((a) => [a.id, a]));
  const scopeOf = new Map(accounts.map((a) => [a.id, accountScopeOf(a, entities, settings)]));
  const mine = (id) => scopeOf.get(id) === 'household';
  const learned = data.categoryRules || null;
  const allRows = (data.transactions || []).filter((t) => t && t.id != null && day(t) && !isBalanceAdjustment(t));
  const rowsIn = allRows.filter((t) => monthOf(day(t)) === month);
  // Transfer legs may pair across the month edge, so pair on a window of the whole ledger.
  const legs = allRows.filter((t) => isTransferTxn(t) && !isHeldForOthers(t));
  const pairs = pairTransfers(legs);
  const view = (t, extra = {}) => ({
    id: t.id,
    date: day(t),
    description: t.description || '',
    amount: round2(t.amount),
    accountId: t.accountId,
    accountName: (acctById.get(t.accountId) || {}).name || '',
    category: t.category || null,
    source: t.source || 'entered',
    sourceRef: t.sourceRef || null,
    ...extra,
  });
  const out = {
    month,
    income: { total: 0, rows: [] },
    contributions: { total: 0, rows: [] },
    necessities: { total: 0, rows: [], debtPayments: { total: 0, rows: [] } },
    discretionary: { total: 0, rows: [] },
    giving: { total: 0, rows: [] },
    savings: { contributions: 0, withdrawals: 0, net: 0, rows: [] },
    unclassified: { moneyIn: 0, moneyOut: 0, rows: [] },
    setAside: { internal: 0, toBusiness: [], excluded: [], held: [], unmatched: [] },
  };
  for (const t of rowsIn) {
    if (!mine(t.accountId)) continue;
    if (isHeldForOthers(t)) {
      out.setAside.held.push(view(t));
      continue;
    }
    const amt = Number(t.amount) || 0;
    if (isTransferTxn(t)) {
      const other = pairs.get(t.id);
      const otherScope = other ? scopeOf.get(other.accountId) : null;
      const acct = acctById.get(t.accountId) || {};
      if (acct.type === 'savings') {
        // Counted once, from the savings account's own side.
        const r = view(t, { bucket: 'savings' });
        if (amt > 0) out.savings.contributions += amt;
        else out.savings.withdrawals += -amt;
        out.savings.rows.push(r);
      } else if (!other) {
        out.setAside.unmatched.push(view(t));
      } else if (otherScope === 'household') {
        out.setAside.internal += 1;
      } else if (otherScope === 'business') {
        if (amt > 0) {
          out.contributions.total += amt;
          out.contributions.rows.push(view(t, { bucket: 'contribution', from: (acctById.get(other.accountId) || {}).name || '' }));
        } else out.setAside.toBusiness.push(view(t));
      } else out.setAside.excluded.push(view(t));
      continue;
    }
    let category = String(t.category || '').toLowerCase();
    if (!category || category === 'other') {
      // Only a rule the household approved (data.categoryRules) is applied here; the
      // built-in guesses already ran when the row was saved and are never re-run.
      const rule = learned && learned[payeeKey(t.description)];
      if (rule) category = String(rule).toLowerCase();
    }
    const bucket = (settings.categoryBuckets && settings.categoryBuckets[category]) || DEFAULT_BUCKET[category] || 'review';
    const r = view(t, { bucket, category });
    if (bucket === 'income' && amt > 0) {
      out.income.total += amt;
      out.income.rows.push(r);
    } else if (bucket === 'necessities' || bucket === 'discretionary' || bucket === 'giving') {
      out[bucket].total += -amt;
      out[bucket].rows.push(r);
      if (bucket === 'necessities' && category === 'debt-payment') {
        out.necessities.debtPayments.total += -amt;
        out.necessities.debtPayments.rows.push(r);
      }
    } else {
      if (amt > 0) out.unclassified.moneyIn += amt;
      else out.unclassified.moneyOut += -amt;
      out.unclassified.rows.push({ ...r, bucket: 'unclassified', payee: payeeKey(t.description) });
    }
  }
  for (const k of ['income', 'necessities', 'discretionary', 'giving']) out[k].total = round2(out[k].total);
  out.contributions.total = round2(out.contributions.total);
  out.necessities.debtPayments.total = round2(out.necessities.debtPayments.total);
  out.savings.contributions = round2(out.savings.contributions);
  out.savings.withdrawals = round2(out.savings.withdrawals);
  out.savings.net = round2(out.savings.contributions - out.savings.withdrawals);
  out.unclassified.moneyIn = round2(out.unclassified.moneyIn);
  out.unclassified.moneyOut = round2(out.unclassified.moneyOut);
  out.cameIn = round2(out.income.total + out.contributions.total);
  out.plan = planFor(settings, month);

  // Debt: one balance sheet, shown apart from the month. Household debts only.
  const homeDebts = debts.filter((d) => {
    if (d.entityId == null) return true;
    const e = entities.find((x) => x.id === d.entityId);
    return !e || e.type === 'personal' || e.type === 'joint';
  });
  const otherDebts = debts.filter((d) => !homeDebts.includes(d));
  const asOfs = homeDebts
    .map((d) => d.asOf || d.balanceAsOf)
    .filter(Boolean)
    .sort();
  out.debt = {
    total: round2(homeDebts.reduce((s, d) => s + (Number(d.balance) || 0), 0)),
    asOf: asOfs.length ? asOfs[asOfs.length - 1] : null,
    count: homeDebts.length,
    unverified: homeDebts.filter((d) => d.unverified || !(d.asOf || d.balanceAsOf)).length,
    monthlyMinimums: round2(homeDebts.reduce((s, d) => s + (Number(d.minPayment) || 0), 0)),
    paidThisMonth: out.necessities.debtPayments.total,
    other: { total: round2(otherDebts.reduce((s, d) => s + (Number(d.balance) || 0), 0)), count: otherDebts.length },
  };

  // Savings balance and the reserve goal: a goal is not savings.
  const bal = deriveAccountBalances(data, currentDate);
  const savingsAccts = accounts.filter((a) => a.type === 'savings' && mine(a.id));
  out.reserve = {
    goal: settings.reserveGoal != null ? Number(settings.reserveGoal) : Number(data.meta && data.meta.bufferTarget) || null,
    savingsBalance: savingsAccts.length ? round2(savingsAccts.reduce((s, a) => s + (bal[a.id] || 0), 0)) : null,
    savingsAccounts: savingsAccts.length,
  };

  // Coverage: say what is missing, never present partial as whole.
  const today = day({ date: currentDate instanceof Date ? currentDate.toISOString() : currentDate });
  const lastCheck = {};
  for (const t of data.transactions || []) {
    const cp = t && balanceCheckpoint(t);
    if (cp && (!lastCheck[t.accountId] || cp.day > lastCheck[t.accountId])) lastCheck[t.accountId] = cp.day;
  }
  const monthEnd = `${month}-31`;
  const reasons = [];
  const missing = [];
  const outdated = [];
  for (const a of accounts.filter((x) => mine(x.id))) {
    const own = rowsIn.filter((t) => t.accountId === a.id);
    if (!own.length) missing.push(a.name || a.id);
    const cp = lastCheck[a.id];
    const ref = today && today < monthEnd ? today : `${month}-28`;
    if (!cp) outdated.push({ account: a.name || a.id, since: null });
    else if (dayNum(ref) - dayNum(cp) > STALE_DAYS) outdated.push({ account: a.name || a.id, since: cp });
  }
  if (!accounts.some((a) => mine(a.id))) reasons.push('No household account is set up yet.');
  if (missing.length) reasons.push(`No records this month for: ${missing.join(', ')}.`);
  if (out.unclassified.rows.length) reasons.push(`${out.unclassified.rows.length} rows are not classified yet.`);
  if (out.setAside.unmatched.length) reasons.push(`${out.setAside.unmatched.length} transfers have no matching account.`);
  const gaps = (settings.planGaps && settings.planGaps.items) || [];
  if (gaps.length) {
    const total = Math.round(gaps.reduce((a, g) => a + (Number(g.monthly) || 0), 0) * 100) / 100;
    reasons.push(`The saved plan leaves out ${gaps.length} workbook line${gaps.length === 1 ? '' : 's'} not yet placed (${gaps.map((g) => g.label).join(', ')}; ${total.toFixed(2)} a month), so planned amounts run short.`);
  }
  if (outdated.length) reasons.push(`Bank balance outdated or never checked: ${outdated.map((o) => o.account).join(', ')}.`);
  out.coverage = { complete: reasons.length === 0, reasons, missingAccounts: missing, outdatedBalances: outdated, rowsThisMonth: rowsIn.length };
  out.scope = {
    household: accounts.filter((a) => mine(a.id)).map((a) => a.name || a.id),
    business: accounts.filter((a) => scopeOf.get(a.id) === 'business').map((a) => a.name || a.id),
    excluded: accounts.filter((a) => scopeOf.get(a.id) === 'excluded').map((a) => a.name || a.id),
    unknown: accounts.filter((a) => scopeOf.get(a.id) === 'unknown').map((a) => a.name || a.id),
  };
  return out;
}

/** Unclassified rows grouped by payee, biggest first, so one approval covers the lot. */
export function unclassifiedGroups(month) {
  const g = new Map();
  for (const r of month.unclassified.rows) {
    const k = r.payee || r.description;
    const e = g.get(k) || { payee: k, sample: r.description, count: 0, moneyIn: 0, moneyOut: 0 };
    e.count += 1;
    if (r.amount > 0) e.moneyIn += r.amount;
    else e.moneyOut += -r.amount;
    g.set(k, e);
  }
  return [...g.values()]
    .map((e) => ({ ...e, moneyIn: round2(e.moneyIn), moneyOut: round2(e.moneyOut) }))
    .sort((a, b) => b.moneyIn + b.moneyOut - (a.moneyIn + a.moneyOut));
}

/** A month's actual against its plan: null planned means "not set", never zero. */
export function planVsActual(m) {
  const actual = { income: m.cameIn, necessities: m.necessities.total, discretionary: m.discretionary.total, savings: m.savings.net, giving: m.giving.total };
  return BUCKETS.map((k) => {
    const planned = m.plan.set ? m.plan[k] : null;
    return { key: k, label: BUCKET_LABEL[k], planned, actual: actual[k], diff: planned == null ? null : round2(actual[k] - planned) };
  });
}
