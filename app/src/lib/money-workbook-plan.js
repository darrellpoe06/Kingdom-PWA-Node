// =============================================================================
// money-workbook-plan — the FUTURE side of the workbook: pay dates, recurring
// bills and debts, prepared for the same one-batch approval (DR-1996)
// =============================================================================
// Bank history alone leaves expected income at $0, bills guessed, and debts
// missing. This reads what the workbook already says about them and proposes
// ADD-ONLY records. Nothing existing is edited or replaced.
//
//   pay schedules   settings.incomeSchedule[salaryId] = {frequency, nextDate}
//                   dates only: the saved salary amount stays the amount.
//   bills           recurringObligations, marked provisional (the workbook calls
//                   them "tentative recurrence"); they replace the app's guesses
//                   for the same payee because a named bill outranks an inferred one
//   debts           accounts with treatAsDebt, marked balanceUnverified
//   rentals         inflows.rentals for a property the app does not have yet (rent charge only;
//                   a saved rental is never edited: a different saved rent is held, not overwritten)
//
// Anything with a conflict, a missing figure, two amounts, or an unanswered
// blocking review item that names it is HELD with its reason.
// Pure: no I/O, no clock.
// =============================================================================
import { stableHash } from './money-workbook-staging.js';

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const words = (s) =>
  norm(s)
    .split(' ')
    .filter((w) => w.length >= 3);
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const day = (v) => String(v || '').slice(0, 10);

const CATEGORY = {
  Utilities: 'utilities',
  Subscription: 'subscriptions',
  Insurance: 'insurance',
  'Clinical business': 'business',
  Rental: 'insurance',
};
export const obligationId = (desc, entity) => `wbo-${stableHash(`${norm(desc)}|${norm(entity)}`)}`;
export const debtAccountKey = (stageId) => stageId;

function entityFor(name, entities) {
  const n = norm(name);
  if (!n) return null;
  const hit = (entities || []).filter(
    (e) => norm(e.name).includes(n) || n.includes(norm(e.name)) || (n === 'personal' && (e.type === 'personal' || e.type === 'joint'))
  );
  return hit.length === 1 ? hit[0].id : null;
}

// An unanswered (or "hold") blocking item that names the record keeps it out.
function blockedBy(pkg, answers, needles) {
  const keys = needles.map(norm).filter((k) => k.length >= 3);
  for (const i of pkg.review || []) {
    if (i.severity !== 'blocking') continue;
    const text = norm(`${i.title} ${i.detail}`);
    if (!keys.some((k) => text.includes(k))) continue;
    const a = answers && answers[i.id] && answers[i.id].choice;
    if (a !== 'as-written') return i;
  }
  return null;
}

export function planFuture(pkg, data, decisions, { today, limit = null }) {
  const answers = (decisions && decisions.answers) || {};
  const entities = (data && data.entities) || [];
  const accounts = (data && data.accounts) || [];
  const existingObl = ((data && data.recurringObligations) || []).filter((o) => o && o.enabled !== false);
  const schedule = (((data && data.moneyPlan) || {}).settings || {}).incomeSchedule || {};
  const salaries = ((data && data.inflows) || {}).salaries || [];
  const held = [];
  const hold = (what, reason) => held.push({ what, reason });
  const proj = pkg.projected || [];

  // ── pay schedules ─────────────────────────────────────────────────────────
  const pay = new Map();
  for (const p of proj) if (p.category === 'Payroll' && (p.inflow || 0) > 0) (pay.get(p.description) || pay.set(p.description, []).get(p.description)).push(p);
  const schedules = [];
  for (const [desc, rows] of pay) {
    const dates = rows
      .map((r) => day(r.proposedDate))
      .filter((d) => d >= today)
      .sort();
    let cands = salaries.filter((s) =>
      words(`${s.source} ${s.who}`).some((x) => words(desc).includes(x) || words(desc).some((y) => y.startsWith(x.slice(0, 5)) && x.length >= 5))
    );
    if (cands.length > 1) {
      const amt = rows[0].inflow;
      const close = cands.filter((s) => Math.abs((Number(s.expected) || 0) / 2 - amt) / amt <= 0.1);
      if (close.length === 1) cands = close;
    }
    if (!dates.length) {
      hold(`Pay dates: ${desc}`, 'the workbook has no upcoming date for it');
      continue;
    }
    if (cands.length !== 1) {
      hold(
        `Pay dates: ${desc}`,
        cands.length ? 'it matches more than one saved income and the amounts do not tell them apart' : 'no saved income matches it: add the income first'
      );
      continue;
    }
    const s = cands[0];
    if (schedule[s.id] && schedule[s.id].frequency && schedule[s.id].nextDate) {
      hold(`Pay dates: ${desc}`, 'a pay schedule is already saved; it is left as you set it');
      continue;
    }
    const days = [...new Set(rows.map((r) => Number(day(r.proposedDate).slice(8, 10))))].sort((a, b) => a - b);
    const semimonthly = rows.length >= 4 && days.length >= 2;
    const monthly = (Number(s.expected) || 0) > 0 ? Number(s.expected) : null;
    const diff = monthly != null ? round2(rows[0].inflow * 2 - monthly) : null;
    schedules.push({
      kind: 'pay-schedule',
      salaryId: s.id,
      label: `${s.source} (${s.who})`,
      frequency: semimonthly ? 'semimonthly' : 'monthly',
      nextDate: dates[0],
      workbookAmount: rows[0].inflow,
      note:
        diff != null && Math.abs(diff) > 1
          ? `The workbook shows ${rows[0].inflow}/paycheck; your saved income is ${monthly}/month. The saved amount is kept.`
          : null,
    });
  }

  // ── bills ──────────────────────────────────────────────────────────────────
  const rec = proj.filter((p) => p.horizon === 'recurring' && (p.outflow || 0) > 0);
  const byDesc = new Map();
  for (const r of rec) (byDesc.get(r.description) || byDesc.set(r.description, []).get(r.description)).push(r);
  const bills = [];
  const taken = new Set(existingObl.map((o) => norm(o.name)));
  for (const [desc, rows] of byDesc) {
    const cat = rows[0].category;
    if (cat === 'Mortgage' || cat === 'Debt') continue; // these ride on the debt record's minimum payment
    if (/carryover/i.test(rows[0].status) || /arrangement|deferred|installment/i.test(desc)) {
      hold(`Bill: ${desc}`, 'a one-time carryover, not a recurring bill');
      continue;
    }
    const amounts = [...new Set(rows.map((r) => round2(r.outflow)))];
    if (amounts.length > 1) {
      hold(`Bill: ${desc}`, `the workbook gives two amounts (${amounts.join(' and ')}): choose one in Bills`);
      continue;
    }
    const block = blockedBy(pkg, answers, [desc]);
    if (block) {
      hold(`Bill: ${desc}`, `an unanswered blocking review item names it: ${block.title}`);
      continue;
    }
    if ([...taken].some((t) => t && (t === norm(desc) || t.includes(norm(desc)) || norm(desc).includes(t)))) {
      hold(`Bill: ${desc}`, 'a bill with this name is already saved; it is left as it is');
      continue;
    }
    const upcoming = rows
      .map((r) => day(r.proposedDate))
      .filter((d) => d >= today)
      .sort();
    if (!upcoming.length) {
      hold(`Bill: ${desc}`, 'the workbook has no upcoming date for it');
      continue;
    }
    const f = rows[0].fundingEntity || rows[0].economicEntity;
    const entityId = entityFor(f, entities);
    bills.push({
      kind: 'bill',
      record: {
        id: obligationId(desc, f),
        name: desc,
        amount: amounts[0],
        frequency: 'monthly',
        nextDue: upcoming[0],
        entityId: entityId || undefined,
        category: CATEGORY[cat] || 'other',
        enabled: true,
        provisional: true,
        source: 'workbook',
        sourceRef: rows[0].sourceRef,
        note: 'From the workbook: tentative recurrence, date and amount not confirmed.',
      },
    });
  }

  // ── debts ──────────────────────────────────────────────────────────────────
  const debts = [];
  for (const d of pkg.debts || []) {
    if (accounts.some((a) => a.workbookId === d.stageId)) continue; // already imported
    const digits = (String(d.creditor).match(/\d{3,}/g) || []).pop() || null;
    const dw = words(d.creditor).filter((w) => !/^\d+$/.test(w));
    const same = accounts.find(
      (a) =>
        (digits && String(a.fragment || '').endsWith(digits.slice(-4))) ||
        (dw.length && dw.every((w) => norm(`${a.name} ${a.institution || ''}`).includes(w)) && !digits)
    );
    if (same) {
      hold(`Debt: ${d.creditor}`, `already saved as "${same.name}"; its terms are left as you set them`);
      continue;
    }
    if (d.balance == null) {
      hold(`Debt: ${d.creditor}`, 'the workbook has no balance for it');
      continue;
    }
    const block = blockedBy(pkg, answers, [d.creditor, digits || '']);
    if (block) {
      hold(`Debt: ${d.creditor}`, `an unanswered blocking review item names it: ${block.title}`);
      continue;
    }
    const isLoan =
      proj.some((p) => p.category === 'Mortgage' && norm(p.description).includes(norm(d.creditor))) || /mortgage|home/i.test(`${d.creditor} ${d.notes || ''}`);
    const dueDay = (String(d.dueText || '').match(/(\d{1,2})\s*$/) || [])[1];
    debts.push({
      kind: 'debt',
      workbookId: d.stageId,
      dueDay: dueDay ? Number(dueDay) : null,
      record: {
        name: d.creditor,
        fragment: digits ? digits.slice(-4) : undefined,
        type: isLoan ? 'loan' : 'credit',
        treatAsDebt: true,
        balance: round2(d.balance),
        minPayment: d.minimumPayment != null ? round2(d.minimumPayment) : 0,
        rate: d.apr != null ? d.apr * 100 : 0,
        rateKnown: d.apr != null,
        entityId: entityFor(d.entity, entities) || undefined,
        workbookId: d.stageId,
        balanceUnverified: true,
        balanceNote: `Workbook Debt register, "${d.status}". Not a verified balance.`,
        source: 'workbook',
      },
    });
  }
  // ── rentals: the rent ledger's CHARGE per property, never its receipts ─────
  // A saved rental with the same name/address is left alone (a different saved rent is held:
  // the workbook may be older than what was confirmed). A property the app lacks is added with
  // the charge only; who paid what, and the Section 8 split, stay as the workbook's note.
  const rentals = [];
  const savedRentals = ((data && data.inflows) || {}).rentals || [];
  const rentKey = (x) => norm(x).replace(/\b(apt|unit|st|street|ave|avenue|ln|lane|dr|drive)\b/g, '').replace(/\s+/g, ' ').trim();
  const poeProps = entityFor('Poe Properties', entities);
  for (const r of pkg.rent || []) {
    const name = String(r.property || '').trim();
    const charge = r.rentCharge;
    if (!name) continue;
    if (!(charge > 0)) {
      hold(`Rent: ${name}`, r.tenant && /vacant/i.test(r.tenant) ? 'workbook marks it vacant, no rent to schedule' : 'the workbook has no rent charge for it');
      continue;
    }
    const k = rentKey(name);
    const saved = savedRentals.find((x) => [x.name, x.address].some((v) => v && rentKey(v) === k));
    if (saved) {
      if (Math.abs((Number(saved.rent) || 0) - charge) > 0.5)
        hold(`Rent: ${name}`, `saved rent is $${round2(saved.rent)} and this older workbook says $${round2(charge)}; the saved figure is kept`);
      continue;
    }
    const block = blockedBy(pkg, answers, [name]);
    if (block) {
      hold(`Rent: ${name}`, `a blocking review item names it and is unanswered: ${block.title}`);
      continue;
    }
    const tenant = r.tenant && !/^(unknown|tenant|vacant)$/i.test(String(r.tenant).trim()) ? String(r.tenant).trim() : '';
    rentals.push({
      record: {
        id: `wbr-${stableHash(k)}`,
        name,
        address: name,
        tenantName: tenant,
        rent: round2(charge),
        status: 'paying',
        entityId: poeProps || undefined,
        provisional: true,
        source: 'workbook',
        workbookId: r.stageId,
        notes: [r.notes, r.section8Allocated ? `Section 8 allocated $${round2(r.section8Allocated)} (provisional)` : null, 'From the workbook rent ledger (charge only); confirm in Real Estate.'].filter(Boolean).join(' | '),
      },
    });
  }
  if (limit != null) {
    for (const [list, what] of [[schedules, (x) => `Pay dates: ${x.label}`], [bills, (x) => `Bill: ${x.record.name}`], [debts, (x) => `Debt: ${x.record.name}`], [rentals, (x) => `Rent: ${x.record.name}`]])
      for (const x of list.splice(limit)) hold(what(x), 'not in this small test batch');
  }
  return { schedules, bills, debts, rentals, held, count: schedules.length + bills.length + debts.length + rentals.length };
}

/**
 * Apply the future-side plan with the shell's writers. Add-only; any failure undoes what this
 * call added. `w` = { setData, addAccounts, deleteAccount }.
 */
export async function applyFuture(plan, w, { batch }) {
  const added = { accounts: [], obligations: [], schedules: [], dueDays: [], rentals: [] };
  try {
    if (plan.debts.length) {
      const seeded = w.addAccounts(plan.debts.map((d) => ({ ...d.record, importBatch: batch })));
      if (!Array.isArray(seeded) || seeded.length !== plan.debts.length) throw new Error('the debts were not all added');
      added.accounts = seeded.map((a) => a.id);
      plan.debts.forEach((d, i) => d.dueDay && added.dueDays.push([`debt-acct-${seeded[i].id}`, d.dueDay]));
    }
    added.obligations = plan.bills.map((b) => b.record.id);
    added.schedules = plan.schedules.map((s) => s.salaryId);
    added.rentals = (plan.rentals || []).map((x) => x.record.id);
    w.setData((d) => {
      const have = new Set((d.recurringObligations || []).map((o) => o.id));
      const mp = d.moneyPlan || {};
      const st = mp.settings || {};
      const sched = { ...(st.incomeSchedule || {}) };
      for (const s of plan.schedules) if (!sched[s.salaryId]) sched[s.salaryId] = { frequency: s.frequency, nextDate: s.nextDate, importBatch: batch };
      const dd = { ...(st.debtDueDays || {}) };
      for (const [id, v] of added.dueDays) if (dd[id] == null) dd[id] = v;
      return {
        ...d,
        recurringObligations: (d.recurringObligations || []).concat(
          plan.bills.filter((b) => !have.has(b.record.id)).map((b) => ({ ...b.record, importBatch: batch }))
        ),
        inflows: {
          ...(d.inflows || {}),
          rentals: ((d.inflows || {}).rentals || []).concat(
            (plan.rentals || []).filter((x) => !((d.inflows || {}).rentals || []).some((y) => y.id === x.record.id)).map((x) => ({ ...x.record, importBatch: batch }))
          ),
        },
        moneyPlan: { ...mp, updatedAt: new Date().toISOString(), settings: { ...st, incomeSchedule: sched, debtDueDays: dd } },
      };
    });
    return { ok: true, added, batch };
  } catch (e) {
    await undoFuture({ added, batch }, w);
    return { ok: false, error: `The plan could not be saved (${(e && e.message) || 'unknown error'}). What this step added was removed.` };
  }
}

export async function undoFuture({ added, batch }, w) {
  for (const id of added.accounts || []) {
    try {
      w.deleteAccount(id);
    } catch {
      /* best effort; the batch tag lets the row be found */
    }
  }
  w.setData((d) => {
    const mp = d.moneyPlan || {};
    const st = mp.settings || {};
    const sched = Object.fromEntries(Object.entries(st.incomeSchedule || {}).filter(([, v]) => !(v && v.importBatch === batch)));
    const dd = { ...(st.debtDueDays || {}) };
    for (const [id] of added.dueDays || []) delete dd[id];
    return {
      ...d,
      recurringObligations: (d.recurringObligations || []).filter((o) => o.importBatch !== batch),
      inflows: { ...(d.inflows || {}), rentals: ((d.inflows || {}).rentals || []).filter((x) => x.importBatch !== batch) },
      moneyPlan: { ...mp, settings: { ...st, incomeSchedule: sched, debtDueDays: dd } },
    };
  });
}

/** The records a batch added, found again from the saved data (so an undo works after a reload). */
export function addedFromData(data, batch) {
  const mp = ((data && data.moneyPlan) || {}).settings || {};
  const accounts = ((data && data.accounts) || []).filter((a) => a.importBatch === batch).map((a) => a.id);
  return {
    batch,
    added: {
      accounts,
      obligations: ((data && data.recurringObligations) || []).filter((o) => o.importBatch === batch).map((o) => o.id),
      schedules: Object.entries(mp.incomeSchedule || {})
        .filter(([, v]) => v && v.importBatch === batch)
        .map(([k]) => k),
      dueDays: accounts.map((id) => [`debt-acct-${id}`]),
      rentals: (((data && data.inflows) || {}).rentals || []).filter((x) => x.importBatch === batch).map((x) => x.id),
    },
  };
}
