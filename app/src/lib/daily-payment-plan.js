// =============================================================================
// daily-payment-plan — every day, every payment, the balance after each day
// (DR-1884). Reads the Safe to Spend engine's own per-pocket timeline; adds NO
// arithmetic of its own for balances. Same attribution rule as cash-forecast.js:
// an item lands on the account it names, else on the pocket's primary (or only)
// spendable account, else on a "not yet on an account" row; the undated reserve
// accrual rides that same fallback row.
//
// Rules held here:
//  * Projected is never "paid": every row is a projection; settled items have
//    already left the engine's items.
//  * Empty days stay (balance carries forward).
//  * Each pocket (entity) is walked on its own; none subsidizes another.
//  * Balances unverified / reconciliation required => status 'unverified', never
//    a confident safe number.
//  * Move suggestions are PROPOSALS: never a mortgage, never an assumption that
//    a creditor agreed, a deferred item stays visible with its original date.
// =============================================================================
import { buildSafeToSpend, resolveScope, round2, isoDay, addDays } from './safe-to-spend.js';

const CASH_TYPES = ['checking', 'savings', 'cash'];
const DAYS_PER_MONTH = 365.25 / 12;
const NEVER_MOVE = new Set(['mortgage', 'tax', 'held-for-others', 'income']);
const MOVABLE = new Set(['bill', 'scheduled', 'debt-min', 'inferred-bill', 'incident']);
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const isEstimate = (it) => !!(it.assumed || it.inferred || it.kind === 'inferred-bill' || it.source === 'inferred');

function weekStart(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - dt.getDay());
  return isoDay(dt);
}

export function dailyPaymentPlan(data, opts = {}) {
  const days = Math.max(1, Math.min(Number(opts.days) || 90, 400));
  const asOfRaw = opts.currentDate instanceof Date ? opts.currentDate : new Date();
  const asOf = new Date(asOfRaw.getFullYear(), asOfRaw.getMonth(), asOfRaw.getDate());
  const settings = opts.settings || data?.moneyPlan?.settings || {};
  const result = buildSafeToSpend(data, {
    currentDate: asOf,
    period: 'custom',
    customEnd: isoDay(addDays(asOf, days)),
    scope: opts.scope || 'consolidated',
    settings,
    visibleEntities: opts.visibleEntities || null,
  });
  const pockets = result.byEntity && result.byEntity.length ? result.byEntity : result.status === 'unavailable' ? [] : [result];
  if (!pockets.length || !pockets.some((p) => (p.timeline || []).length)) {
    return {
      status: 'unavailable',
      reasons: ['No balances or dated items are on file yet, so no day-by-day plan can be built.'],
      asOf: isoDay(asOf),
      rows: [],
      weeks: [],
      months: [],
      moves: [],
      accounts: [],
    };
  }

  const entities = opts.visibleEntities || data?.entities || [];
  const accounts = (data?.accounts || []).filter((a) => a && a.id && CASH_TYPES.includes(a.type) && !a.inLegal && !a.treatAsDebt);
  const accountName = new Map(accounts.map((a) => [a.id, a.name]));
  const acct = new Map(); // id -> { id, name, pocket, balance, start }
  const dayIso = pockets[0].timeline.map((t) => t.date);
  const rows = dayIso.map((date) => {
    const [y, m, d] = date.split('-').map(Number);
    return {
      date,
      weekday: WEEKDAYS[new Date(y, m - 1, d).getDay()],
      items: [],
      in: 0,
      out: 0,
      accrued: 0,
      balance: 0,
      pockets: [],
      accountBalances: {},
      belowCushion: false,
      overdraft: false,
    };
  });
  const idx = new Map(dayIso.map((d, i) => [d, i]));
  const unverified = [];

  for (const pocket of pockets) {
    const pid = pocket.scope.id;
    const sc = pocket.scope.kind === 'personal' ? resolveScope(data, 'personal', entities) : resolveScope(data, pid, entities);
    const inScope = (eid) => (eid == null || eid === '' ? !!sc.includeUnassigned : sc.entityIds.includes(eid));
    const mine = accounts.filter((a) => inScope(a.entityId));
    const sources = new Map((pocket.balanceSources || []).map((b) => [b.id, b]));
    const primary = mine.find((a) => a.isPrimary) || (mine.length === 1 ? mine[0] : null);
    const fallbackId = primary ? primary.id : `pocket:${pid}`;
    const cushion = round2(Number(pocket.lines && pocket.lines.minCushion) || 0);
    const rec = (id, name, balance) => {
      if (!acct.has(id)) acct.set(id, { id, name, pocket: pocket.scope.label, balance: round2(balance), running: round2(balance) });
      return acct.get(id);
    };
    for (const a of mine) rec(a.id, a.name, (sources.get(a.id) || {}).counted === false ? 0 : Number((sources.get(a.id) || {}).balance) || 0);
    if (!primary) rec(fallbackId, `${pocket.scope.label}: items not yet on an account`, 0);
    if (pocket.reconciliationRequired) unverified.push(`${pocket.scope.label}: balances need reconciling`);
    if (pocket.status === 'estimate') unverified.push(`${pocket.scope.label}: projection uses estimates`);

    const dailyAccrual =
      ((Number(pocket.monthly && pocket.monthly.living) || 0) +
        (Number(pocket.monthly && pocket.monthly.tax) || 0) +
        (Number(pocket.monthly && pocket.monthly.savings) || 0)) /
      DAYS_PER_MONTH;
    const accountIds = [...acct.values()].filter((a) => a.pocket === pocket.scope.label).map((a) => a.id);
    const tl = pocket.timeline;
    for (let i = 0; i < tl.length && i < rows.length; i++) {
      const t = tl[i];
      const row = rows[i];
      for (const it of t.items || []) {
        const amount = Number(it.amount) || 0;
        const target = it.accountId && mine.some((a) => a.id === it.accountId) ? it.accountId : fallbackId;
        acct.get(target).running = round2(acct.get(target).running + amount);
        row.items.push({
          date: it.date,
          label: it.label,
          amount: round2(amount),
          kind: it.kind || (amount > 0 ? 'income' : 'bill'),
          estimate: isEstimate(it),
          accountId: target.startsWith('pocket:') ? null : target,
          accountName: accountName.get(target) || 'Not yet on an account',
          pocket: pocket.scope.label,
          pocketId: pid,
        });
      }
      if (i > 0 && dailyAccrual) acct.get(fallbackId).running = round2(acct.get(fallbackId).running - dailyAccrual);
      row.in = round2(row.in + (Number(t.in) || 0));
      row.out = round2(row.out + (Number(t.out) || 0));
      row.accrued = round2(row.accrued + (Number(t.accrued) || 0));
      row.balance = round2(row.balance + t.cash);
      row.pockets.push({ id: pid, label: pocket.scope.label, cash: t.cash, cushion });
      for (const id of accountIds) row.accountBalances[id] = acct.get(id).running;
      if (t.cash < 0) row.overdraft = true;
      if (t.cash < cushion) row.belowCushion = true;
    }
  }

  // Self-check: account running balances add up to each pocket's engine cash.
  let selfCheckOk = true;
  for (const row of rows) {
    for (const p of row.pockets) {
      const names = [...acct.values()].filter((a) => a.pocket === p.label).map((a) => a.id);
      const sum = round2(names.reduce((s, id) => s + (row.accountBalances[id] || 0), 0));
      if (Math.abs(sum - p.cash) > 0.05) selfCheckOk = false;
    }
  }

  const lowest = rows.reduce((lo, r) => (r.balance < lo.balance ? r : lo), rows[0]);
  const overdraftDate = (rows.find((r) => r.overdraft) || {}).date || null;

  // Weekly and monthly totals (every payment and every deposit in the window).
  const bucket = (keyOf, labelOf) => {
    const m = new Map();
    for (const r of rows) {
      const k = keyOf(r.date);
      if (!m.has(k)) m.set(k, { key: k, label: labelOf(k), from: r.date, to: r.date, in: 0, out: 0, accrued: 0, endBalance: r.balance, lowest: r.balance });
      const b = m.get(k);
      b.to = r.date;
      b.in = round2(b.in + r.in);
      b.out = round2(b.out + r.out);
      b.accrued = round2(b.accrued + r.accrued);
      b.endBalance = r.balance;
      b.lowest = Math.min(b.lowest, r.balance);
    }
    return [...m.values()];
  };
  const weeks = bucket(weekStart, (k) => `Week of ${k}`);
  const months = bucket(
    (d) => d.slice(0, 7),
    (k) => k
  );

  // Proposed moves: for each pocket going below its cushion, the movable,
  // non-mortgage payments up to the low day, latest first, until the shortfall
  // is covered; proposed date = the day after the next income on/after the low day.
  const moves = [];
  for (const pocket of pockets) {
    const cushion = round2(Number(pocket.lines && pocket.lines.minCushion) || 0);
    const tl = pocket.timeline || [];
    let low = tl[0];
    for (const t of tl) if (t.cash < low.cash) low = t;
    if (!low || low.cash >= cushion) continue;
    const shortfall = round2(cushion - low.cash);
    const lowIdx = idx.get(low.date);
    const income =
      tl
        .slice(lowIdx)
        .flatMap((t) => (t.items || []).filter((it) => it.amount > 0 && !isEstimate(it)).map((it) => ({ ...it, date: t.date })))
        .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
    const candidates = tl
      .slice(0, lowIdx + 1)
      .flatMap((t) => (t.items || []).filter((it) => it.amount < 0 && MOVABLE.has(it.kind) && !NEVER_MOVE.has(it.kind)).map((it) => ({ ...it, date: t.date })))
      .sort((a, b) => b.date.localeCompare(a.date));
    const picks = [];
    let covered = 0;
    for (const c of candidates) {
      if (covered >= shortfall) break;
      picks.push(c);
      covered = round2(covered + Math.abs(c.amount));
    }
    moves.push({
      pocket: pocket.scope.label,
      lowDate: low.date,
      lowBalance: low.cash,
      cushion,
      shortfall,
      overdraft: low.cash < 0,
      proposedDate: income ? isoDay(addDays(new Date(`${income.date}T00:00:00`), 1)) : null,
      incomeAnchor: income ? { label: income.label, date: income.date, amount: income.amount } : null,
      covers: round2(covered),
      fullyCovered: covered >= shortfall,
      payments: picks.map((p) => ({ label: p.label, amount: Math.abs(p.amount), originalDate: p.date, kind: p.kind })),
      note: 'Proposal only. Mortgages are never moved. No creditor has agreed to any change; each payment stays visible on its original date until you confirm it was moved.',
    });
  }

  const reasons = [...new Set([...unverified, ...((result.confidence && result.confidence.reasons) || [])])];
  const status = result.reconciliationRequired || unverified.length ? 'unverified' : result.status;
  return {
    status,
    reasons,
    asOf: isoDay(asOf),
    days,
    rows,
    weeks,
    months,
    moves,
    accounts: [...acct.values()].map((a) => ({ id: a.id, name: a.name, pocket: a.pocket, startBalance: a.balance })),
    lowest: { date: lowest.date, balance: lowest.balance },
    overdraftDate,
    selfCheckOk,
    totals: { in: round2(rows.reduce((s, r) => s + r.in, 0)), out: round2(rows.reduce((s, r) => s + r.out, 0)), endBalance: rows[rows.length - 1].balance },
  };
}
