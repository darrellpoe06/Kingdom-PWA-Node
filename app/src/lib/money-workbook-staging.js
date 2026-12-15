// =============================================================================
// money-workbook-staging — read a consolidated Money workbook into a STAGING
// package. Nothing here writes to the books (DR-1868).
// =============================================================================
// The workbook's own contract ("Read Me for Claude" > Import contract): stage
// IDs and source references; match existing records before insert; preserve
// legitimate repeats; never import the evidence archive or projections as
// actual transactions; dry run, backup, diff, approval, rollback.
//
// This module is the DRY RUN's first half. It turns the sheets into seven
// kinds of staged record and keeps them apart on purpose:
//
//   accounts   one dated balance SNAPSHOT per account (a balance is never a
//              transaction); Christiana's money is flagged excluded
//   actual     posted bank rows, signed amount, the bank's running balance kept
//              in its own field and never read as an amount
//   pending    items already inside the available balance: never deducted again
//   projected  December calendar + Jan-Mar recurring + deferred obligations:
//              paid is always false; scenario balances are outputs, not actuals
//   rent, debts, goals   records with their notes and sources
//   evidence   every historical evidence sheet, rows kept whole under `fields`
//              (no top-level amount or date, so nothing can mistake one for a
//              transaction) with the sheet's own import treatment
//   review     the workbook's own Needs Review rows plus everything this module
//              could not decide: duplicates, conflicts, uncertain classes
//
// Everything keeps its descriptions, notes, source file / sheet / row, and a
// stable id: the workbook's Record ID where it has one, otherwise a hash of the
// row's content with an occurrence number so legitimate repeats survive.
// A blank cell is unknown (null), never zero.
//
// Pure: no I/O, no clock (the caller passes `today`), no randomness. The same
// workbook always stages to the same package.
// =============================================================================

export const STAGING_VERSION = 1;

export const SHEET = {
  readMe: 'Read Me for Claude',
  accounts: 'Accounts',
  actual: 'Actual bank activity',
  pending: 'Pending activity',
  december: 'December calendar',
  daily: 'Daily projection',
  deferred: 'Deferred obligations',
  recurring: 'Recurring Jan-Mar',
  rent: 'Rent ledger',
  debts: 'Debt register',
  goals: 'Goals',
  needsReview: 'Needs Review',
};

// Historical evidence: kept, never additive transactions.
export const EVIDENCE_SHEETS = [
  'Statement evidence',
  'Obligations evidence',
  'Receipts evidence',
  'FSB source evidence',
  'January source evidence',
  'Workbook evidence archive',
  'Source inventory',
];

// ── small pure helpers ──────────────────────────────────────────────────────
const txt = (v) => {
  if (v == null) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
};
const num = (v) => {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[$,\s]/g, ''));
  return Number.isFinite(n) ? n : null;
};
const day = (v) => {
  const s = txt(v);
  const m = s && s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
};
const cents = (n) => Math.round((Number(n) || 0) * 100);
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const tokens = (s) =>
  new Set(
    norm(s)
      .split(' ')
      .filter((t) => t.length >= 3)
  );

// cyrb53: a small stable hash, so ids do not depend on row order or a clock.
export function stableHash(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

// id = prefix + content hash; the Nth identical row gets "#N" so a legitimate
// repeat is kept, not collapsed, and re-staging gives the same ids.
function idMinter() {
  const seen = new Map();
  return (prefix, key) => {
    const base = `${prefix}-${stableHash(key)}`;
    const n = (seen.get(base) || 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}#${n}`;
  };
}

// ── reading a SheetJS workbook ──────────────────────────────────────────────
// -> { [sheetName]: { headers, rows: [{ n: excelRow, v: { header: value } }] } }
export function readWorkbookSheets(XLSX, workbook) {
  const out = {};
  for (const name of workbook.SheetNames || []) {
    const aoa = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: true, defval: null, blankrows: true });
    const hi = aoa.findIndex((r) => r.some((c) => c != null && String(c).trim() !== ''));
    if (hi < 0) {
      out[name] = { headers: [], rows: [] };
      continue;
    }
    const headers = aoa[hi].map((h) => (h == null ? '' : String(h).trim()));
    const rows = [];
    for (let i = hi + 1; i < aoa.length; i++) {
      const r = aoa[i];
      if (!r.some((c) => c != null && String(c).trim() !== '')) continue;
      const v = {};
      headers.forEach((h, c) => {
        if (h && !(h in v)) v[h] = r[c] == null ? null : r[c];
      });
      rows.push({ n: i + 1, v });
    }
    out[name] = { headers, rows };
  }
  return out;
}

// ── the review queue ────────────────────────────────────────────────────────
// kinds: workbook-review | classification | cash-app | transfer-unpaired |
//        match-obligation | balance-outdated | balance-unknown | pending-unconfirmed |
//        entity-differs | entity-unverified | unknown-tenant | provisional |
//        duplicate-record-id | bad-field | missing-sheet | repeat |
//        probable-duplicate | account-unmapped
function reviewList() {
  const items = [];
  const ids = new Set();
  return {
    items,
    add({ kind, severity = 'review', refId = null, sheet = null, sourceRow = null, title, detail = null, proposed = null, candidates = null }) {
      const id = `RV-${stableHash([kind, refId, title].join('|'))}`;
      if (ids.has(id)) return;
      ids.add(id);
      items.push({ id, kind, severity, status: 'open', refId, sheet, sourceRow, title, detail, proposed, candidates });
    },
  };
}

const sourceRef = (sheet, n, extra) => ({ sheet, row: n, ...(extra || {}) });

// The projection sheets end in one balance column per account plus a combined
// one. They are read by exclusion, so a workbook with other accounts keeps its
// own columns instead of losing them.
const DECEMBER_BASE_COLUMNS = new Set([
  'Record ID',
  'Proposed date',
  'Account',
  'Entity',
  'Description',
  'Category',
  'Inflow',
  'Outflow',
  'Flow type',
  'Status',
  'Notes',
  'Budget month',
  'Source',
]);
const DAILY_BASE_COLUMNS = new Set(['Date', 'External income $', 'External expense $', 'Personal cushion gap', 'Status']);
const otherColumns = (v, base) =>
  Object.fromEntries(
    Object.keys(v)
      .filter((k) => !base.has(k))
      .map((k) => [k, num(v[k])])
  );

// ── stage the workbook ──────────────────────────────────────────────────────
export function stageWorkbook(sheets, { fileName = null, today = null } = {}) {
  const review = reviewList();
  const need = (name) => {
    const s = sheets[name];
    if (!s)
      review.add({
        kind: 'missing-sheet',
        severity: 'blocking',
        title: `The worksheet "${name}" is not in this file`,
        detail: 'Nothing was staged from it.',
        sheet: name,
      });
    return s ? s.rows : [];
  };

  // Debt register first: its entity answers "who really owes this" for the
  // rows that fund a debt from another entity's account.
  const debtRows = need(SHEET.debts);
  const debtMint = idMinter();
  const debts = debtRows.map(({ n, v }) => {
    const creditor = txt(v['Creditor']);
    const notes = txt(v['Notes']);
    const rec = {
      stageId: debtMint('DEBT', [creditor, v['Entity']].join('|')),
      kind: 'debt',
      creditor,
      entity: txt(v['Entity']),
      balance: num(v['Principal / balance']),
      minimumPayment: num(v['Minimum / planned payment']),
      apr: num(v['APR decimal']),
      dueText: txt(v['Due date text']),
      notes,
      status: txt(v['Status']),
      source: txt(v['Source']),
      sourceRef: sourceRef(SHEET.debts, n),
    };
    if (/entity verify|verify entity/i.test(notes || '')) {
      review.add({
        kind: 'entity-unverified',
        refId: rec.stageId,
        sheet: SHEET.debts,
        sourceRow: n,
        title: `${creditor}: which entity owes this?`,
        detail: notes,
      });
    }
    if (/conflict|differ|uncertain|verify/i.test(notes || '') && !/entity verify|verify entity/i.test(notes || '')) {
      review.add({
        kind: 'workbook-review',
        severity: 'info',
        refId: rec.stageId,
        sheet: SHEET.debts,
        sourceRow: n,
        title: `${creditor}: ${notes}`,
        detail: txt(v['Status']),
      });
    }
    return rec;
  });
  const debtByName = debts.filter((d) => d.creditor).map((d) => ({ d, n: norm(d.creditor) }));
  // A payment line whose name is (or begins) a debt's creditor, when exactly one
  // debt answers to it: the debt's entity is the proposed economic owner.
  const owningDebt = (desc) => {
    const nd = norm(desc);
    if (nd.length < 3) return null;
    const hits = debtByName.filter(({ n }) => n === nd || n.startsWith(`${nd} `) || nd.startsWith(`${n} `));
    return hits.length === 1 ? hits[0].d : null;
  };
  const economic = (rec, sheet, n) => {
    const debt = owningDebt(rec.description);
    if (debt && debt.entity && rec.fundingEntity && debt.entity !== rec.fundingEntity) {
      rec.economicEntity = debt.entity;
      rec.economicEntityBasis = `Debt register: ${debt.creditor} belongs to ${debt.entity}`;
      review.add({
        kind: 'entity-differs',
        refId: rec.stageId,
        sheet,
        sourceRow: n,
        title: `${rec.description}: paid from ${rec.fundingEntity} funds, belongs to ${debt.entity}`,
        detail: rec.economicEntityBasis,
        proposed: { economicEntity: debt.entity },
      });
    }
    return rec;
  };

  // ── accounts: dated snapshots, never transactions ──
  const accMint = idMinter();
  const accounts = need(SHEET.accounts).map(({ n, v }) => {
    const name = txt(v['Account']);
    const asOf = txt(v['As of']);
    const asOfDay = day(asOf);
    const balance = num(v['Available balance']);
    const excluded = /excluded/i.test(txt(v['Entity']) || '') || /christian/i.test(name || '');
    const freshness = !asOfDay ? 'unknown' : today && asOfDay === today ? 'same-day-report' : today && asOfDay < today ? 'outdated' : 'dated';
    const rec = {
      stageId: accMint('ACCT', name || ''),
      kind: 'account-snapshot',
      account: name,
      entity: txt(v['Entity']),
      balance,
      asOf,
      freshness,
      verification: 'unverified', // only a bank upload or a live check can verify
      statusNote: txt(v['Status']),
      source: txt(v['Source / note']),
      excluded,
      countsTowardHouseholdCash: !excluded && balance != null,
      sourceRef: sourceRef(SHEET.accounts, n),
    };
    if (excluded) rec.exclusionNote = "Christiana's money is never part of available household funds.";
    if (!excluded && balance == null)
      review.add({
        kind: 'balance-unknown',
        refId: rec.stageId,
        sheet: SHEET.accounts,
        sourceRow: n,
        title: `${name}: no current balance on file`,
        detail: rec.statusNote,
      });
    if (freshness === 'outdated')
      review.add({
        kind: 'balance-outdated',
        severity: 'info',
        refId: rec.stageId,
        sheet: SHEET.accounts,
        sourceRow: n,
        title: `${name}: balance is from ${asOf}`,
        detail: rec.statusNote || 'Refresh before use.',
      });
    return rec;
  });

  // ── evidence sheets (kept whole, never additive) ──
  const evidence = {};
  for (const sheetName of EVIDENCE_SHEETS) {
    const s = sheets[sheetName];
    if (!s) {
      evidence[sheetName] = [];
      continue;
    }
    const mint = idMinter();
    evidence[sheetName] = s.rows.map(({ n, v }) => ({
      stageId: mint('EVD', `${sheetName}|${JSON.stringify(v)}`),
      kind: 'evidence',
      sheet: sheetName,
      sourceRow: n,
      importTreatment: txt(v['Import treatment']) || 'Evidence only; never an additive transaction',
      fields: v,
    }));
  }
  const receipts = evidence['Receipts evidence'] || [];

  // ── actual bank rows ──
  const actMint = idMinter();
  const seenRecordIds = new Set();
  const actual = need(SHEET.actual).map(({ n, v }) => {
    const recordId = txt(v['Record ID']);
    const date = day(v['Posting date']);
    const amount = num(v['Signed amount']);
    const category = txt(v['Category']);
    const description = txt(v['Description']);
    const account = txt(v['Account']);
    let stageId = recordId || actMint('ACT', [account, date, amount, description].join('|'));
    if (recordId && seenRecordIds.has(recordId)) {
      review.add({
        kind: 'duplicate-record-id',
        severity: 'blocking',
        refId: recordId,
        sheet: SHEET.actual,
        sourceRow: n,
        title: `Record ID ${recordId} appears more than once`,
        detail: 'Both rows kept; the second is suffixed until you decide.',
      });
      stageId = `${recordId}#row${n}`;
    }
    if (recordId) seenRecordIds.add(recordId);
    const flags = [];
    if (!date) flags.push('bad-date');
    if (amount == null) flags.push('no-amount');
    const isCashApp = /cash app/i.test(category || '') || /cash\s?app/i.test(description || '');
    // "Cash App – confirm rental / transfer" is a Cash App row, not an own-account transfer
    const isTransfer = !isCashApp && /transfer/i.test(category || '');
    const unclassified = /^unclassified/i.test(category || '');
    if (isCashApp) flags.push('cash-app');
    if (isTransfer) flags.push('transfer');
    if (unclassified) flags.push('unclassified');
    const importReview = txt(v['Import review']);
    if (/match obligation/i.test(importReview || '')) flags.push('match-obligation');
    const rec = {
      stageId,
      kind: 'actual',
      date,
      account,
      fundingEntity: txt(v['Entity']),
      economicEntity: null, // unknown unless a source says otherwise; blank is not "same as funding"
      description,
      category,
      amount,
      runningBalance: num(v['Bank running balance']), // the bank's balance after the row; NEVER the amount
      budgetMonth: txt(v['Budget month']),
      status: txt(v['Status']),
      source: txt(v['Source']),
      sourceRef: sourceRef(SHEET.actual, n, { sourceRow: num(v['Source row']) }),
      importReview,
      flags,
      // income only when it is not a Cash App row, a transfer or unclassified
      incomeStatus: amount == null ? 'unknown' : amount > 0 ? (isCashApp || isTransfer || unclassified ? 'excluded-until-matched' : 'candidate') : 'not-income',
      pairId: null,
    };
    for (const f of flags) {
      if (f === 'bad-date' || f === 'no-amount')
        review.add({
          kind: 'bad-field',
          severity: 'blocking',
          refId: stageId,
          sheet: SHEET.actual,
          sourceRow: n,
          title: `Row ${n}: ${f === 'bad-date' ? 'date not understood' : 'amount missing'}`,
          detail: description,
        });
    }
    if (unclassified)
      review.add({
        kind: 'classification',
        refId: stageId,
        sheet: SHEET.actual,
        sourceRow: n,
        title: description || '(no description)',
        detail: `${amount == null ? '' : amount} on ${date || '?'}`,
        proposed: null,
      });
    if (flags.includes('match-obligation'))
      review.add({
        kind: 'match-obligation',
        severity: 'info',
        refId: stageId,
        sheet: SHEET.actual,
        sourceRow: n,
        title: description || '(no description)',
        detail: 'The workbook marks this "match obligation before import".',
      });
    if (isCashApp) {
      const cand = amount != null ? receipts.filter((e) => Math.abs(num(e.fields['Amount $']) || 0) === Math.abs(amount)).map((e) => e.stageId) : [];
      review.add({
        kind: 'cash-app',
        refId: stageId,
        sheet: SHEET.actual,
        sourceRow: n,
        title: description || '(no description)',
        detail: `Cash App ${amount} on ${date}: not income, rent or an expense until matched to a tenant receipt or a bank transfer.`,
        candidates: cand.length ? cand : null,
      });
    }
    return economic(rec, SHEET.actual, n);
  });

  // Own-account transfers: pair a debit in one account with the equal credit in
  // another within three days. Unpaired ones go to review; nothing is income.
  const transfers = actual.filter((r) => r.flags.includes('transfer') && r.date && r.amount != null);
  const used = new Set();
  for (const a of transfers) {
    if (used.has(a.stageId) || a.amount >= 0) continue;
    const mate = transfers.find(
      (b) =>
        !used.has(b.stageId) &&
        b !== a &&
        b.account !== a.account &&
        cents(b.amount) === -cents(a.amount) &&
        Math.abs(Date.parse(b.date) - Date.parse(a.date)) <= 3 * 86400000
    );
    if (mate) {
      used.add(a.stageId);
      used.add(mate.stageId);
      a.pairId = mate.pairId = `PAIR-${stableHash([a.stageId, mate.stageId].sort().join('|'))}`;
    }
  }
  for (const t of transfers) {
    if (!t.pairId)
      review.add({
        kind: 'transfer-unpaired',
        refId: t.stageId,
        sheet: SHEET.actual,
        sourceRow: t.sourceRef.row,
        title: t.description || '(no description)',
        detail: `${t.amount} on ${t.date} from ${t.account}: no equal and opposite row in another account within three days. It may be paired with an account this workbook does not cover.`,
      });
  }

  // identical rows in the workbook are kept (legitimate repeats), and named
  const sameKey = new Map();
  for (const r of actual) {
    const k = [r.account, r.date, r.amount, norm(r.description)].join('|');
    sameKey.set(k, (sameKey.get(k) || []).concat(r.stageId));
  }
  for (const ids of sameKey.values()) {
    if (ids.length > 1)
      review.add({
        kind: 'repeat',
        severity: 'info',
        refId: ids[0],
        title: `${ids.length} identical rows kept (same account, day, amount and description)`,
        detail: ids.join(', '),
        candidates: ids,
      });
  }

  // ── pending: already inside the available balance ──
  const pendMint = idMinter();
  const pending = need(SHEET.pending).map(({ n, v }) => {
    const status = txt(v['Status']);
    const included = /(included|reflected)/i.test(status || '') && /(available|balance)/i.test(status || '');
    const rec = {
      stageId: pendMint('PEND', [v['Date observed'], v['Account'], v['Description'], v['Signed amount']].join('|')),
      kind: 'pending',
      dateObserved: day(v['Date observed']),
      account: txt(v['Account']),
      fundingEntity: txt(v['Entity']),
      description: txt(v['Description']),
      category: txt(v['Category']),
      amount: num(v['Signed amount']),
      status,
      reflectedInAvailableBalance: included ? true : null,
      deductAgain: included ? false : null,
      budgetMonth: txt(v['Budget month']),
      source: txt(v['Source']),
      sourceRef: sourceRef(SHEET.pending, n),
    };
    if (!included)
      review.add({
        kind: 'pending-unconfirmed',
        refId: rec.stageId,
        sheet: SHEET.pending,
        sourceRow: n,
        title: `${rec.description}: is it already in the balance?`,
        detail: status,
      });
    if (/^unclassified/i.test(rec.category || ''))
      review.add({
        kind: 'classification',
        refId: rec.stageId,
        sheet: SHEET.pending,
        sourceRow: n,
        title: rec.description || '(no description)',
        detail: `pending ${rec.amount}`,
      });
    return rec;
  });

  // ── projected: never paid ──
  const projMint = idMinter();
  const projected = [];
  for (const { n, v } of need(SHEET.december)) {
    const id = txt(v['Record ID']);
    const flow = /internal/i.test(txt(v['Flow type']) || '') ? 'internal' : 'external';
    const rec = {
      stageId: id || projMint('PRJ', JSON.stringify(v)),
      kind: 'projected',
      horizon: 'december',
      proposedDate: day(v['Proposed date']),
      account: txt(v['Account']),
      fundingEntity: txt(v['Entity']),
      economicEntity: null,
      description: txt(v['Description']),
      category: txt(v['Category']),
      inflow: num(v['Inflow']),
      outflow: num(v['Outflow']),
      flow, // internal legs never count in consolidated external totals
      status: txt(v['Status']) || 'Projected',
      notes: txt(v['Notes']),
      budgetMonth: txt(v['Budget month']),
      source: txt(v['Source']),
      paid: false,
      // the workbook's own running balances: scenario output, never actual
      scenario: otherColumns(v, DECEMBER_BASE_COLUMNS),
      sourceRef: sourceRef(SHEET.december, n),
    };
    if (/^unclassified/i.test(rec.category || ''))
      review.add({
        kind: 'classification',
        refId: rec.stageId,
        sheet: SHEET.december,
        sourceRow: n,
        title: `${rec.description} (planned ${rec.proposedDate})`,
        detail: `outflow ${rec.outflow ?? ''}${rec.notes ? ` · ${rec.notes}` : ''}`,
      });
    if (/unconfirmed|not approved|requires|verify|not received|not shown/i.test(`${rec.notes} ${rec.status}`))
      review.add({
        kind: 'provisional',
        severity: 'info',
        refId: rec.stageId,
        sheet: SHEET.december,
        sourceRow: n,
        title: `${rec.description} (${rec.proposedDate})`,
        detail: rec.notes,
      });
    projected.push(economic(rec, SHEET.december, n));
  }
  for (const { n, v } of need(SHEET.recurring)) {
    const rec = {
      stageId: projMint('REC', [v['Projected date'], v['Account'], v['Description'], v['Inflow'], v['Outflow']].join('|')),
      kind: 'projected',
      horizon: 'recurring',
      proposedDate: day(v['Projected date']),
      account: txt(v['Account']),
      fundingEntity: txt(v['Entity']),
      economicEntity: null,
      description: txt(v['Description']),
      category: txt(v['Category']),
      inflow: num(v['Inflow']),
      outflow: num(v['Outflow']),
      flow: 'external',
      status: txt(v['Status']) || 'Tentative',
      notes: null,
      budgetMonth: txt(v['Budget month']),
      source: txt(v['Source']),
      paid: false,
      estimate: true, // dates and amounts stay estimates until verified
      scenario: null,
      sourceRef: sourceRef(SHEET.recurring, n),
    };
    projected.push(economic(rec, SHEET.recurring, n));
  }

  // deferred obligations: kept visible, held, not paid
  const defMint = idMinter();
  const deferred = need(SHEET.deferred).map(({ n, v }) => {
    const rec = {
      stageId: defMint('DEF', [v['December day'], v['Account'], v['Item'], v['Outflow ($)']].join('|')),
      kind: 'deferred',
      decemberDay: num(v['December day']),
      account: txt(v['Account']),
      fundingEntity: null,
      description: txt(v['Item']),
      inflow: num(v['Inflow ($)']),
      outflow: num(v['Outflow ($)']),
      assumption: txt(v['Status / assumption']),
      status: txt(v['Status']),
      source: txt(v['Source']),
      paid: false,
      approvalRequired: /approval required/i.test(txt(v['Status']) || ''),
      sourceRef: sourceRef(SHEET.deferred, n),
    };
    rec.description && (rec.fundingEntity = (accounts.find((a) => a.account === rec.account) || {}).entity || null);
    return economic(rec, SHEET.deferred, n);
  });

  // rent ledger: charges and receipts, apart from bank deposits
  const rentMint = idMinter();
  const rent = need(SHEET.rent).map(({ n, v }) => {
    const rec = {
      stageId: rentMint('RENT', [v['Property'], v['Budget month']].join('|')),
      kind: 'rent-ledger',
      property: txt(v['Property']),
      tenant: txt(v['Tenant']),
      rentCharge: num(v['Rent charge']),
      tenantRentReceived: num(v['Tenant rent received']),
      section8Allocated: num(v['Section 8 allocated']),
      sanitaryCharge: num(v['Sanitary charge']),
      notes: txt(v['Notes']),
      budgetMonth: txt(v['Budget month']),
      status: txt(v['Status']),
      source: txt(v['Source']),
      sourceRef: sourceRef(SHEET.rent, n),
    };
    if (!rec.tenant || /^(unknown)$/i.test(rec.tenant))
      review.add({
        kind: 'unknown-tenant',
        refId: rec.stageId,
        sheet: SHEET.rent,
        sourceRow: n,
        title: `${rec.property}: tenant name not on file`,
        detail: rec.notes,
      });
    if (/provisional/i.test(rec.notes || ''))
      review.add({
        kind: 'provisional',
        refId: rec.stageId,
        sheet: SHEET.rent,
        sourceRow: n,
        title: `${rec.property}: ${rec.notes}`,
        detail: 'The Section 8 / tenant split is provisional.',
      });
    return rec;
  });

  // goals: a target is not a balance
  const goals = need(SHEET.goals).map(({ n, v }) => ({
    stageId: `GOAL-${stableHash(String(v['Goal']))}`,
    kind: 'goal',
    goal: txt(v['Goal']),
    amount: num(v['Amount']),
    status: txt(v['Status']),
    source: txt(v['Source']),
    isCash: false,
    sourceRef: sourceRef(SHEET.goals, n),
  }));

  // daily projection: scenario output, kept for comparison with the future calendar
  const dailyMint = idMinter();
  const scenarioDaily = (sheets[SHEET.daily] ? sheets[SHEET.daily].rows : []).map(({ n, v }) => ({
    stageId: dailyMint('DAY', String(v['Date'])),
    kind: 'scenario-day',
    date: day(v['Date']),
    externalIncome: num(v['External income $']),
    externalExpense: num(v['External expense $']),
    balances: otherColumns(v, DAILY_BASE_COLUMNS),
    personalCushionGap: num(v['Personal cushion gap']),
    status: txt(v['Status']),
    sourceRef: sourceRef(SHEET.daily, n),
  }));

  // the workbook's own Needs Review rows, verbatim
  for (const { n, v } of need(SHEET.needsReview)) {
    review.add({
      kind: 'workbook-review',
      severity: 'blocking',
      refId: `WBR-${stableHash(String(v['Issue']))}`,
      sheet: SHEET.needsReview,
      sourceRow: n,
      title: txt(v['Issue']) || '(untitled)',
      detail: txt(v['Conflicting or missing detail']),
      proposed: txt(v['Resolution required']),
    });
  }

  const readMe = sheets[SHEET.readMe]
    ? sheets[SHEET.readMe].rows.map(({ n, v }) => ({
        rule: txt(Object.values(v)[0]),
        meaning: txt(Object.values(v)[1]),
        sourceRef: sourceRef(SHEET.readMe, n),
      }))
    : [];

  return {
    version: STAGING_VERSION,
    fileName,
    today,
    accounts,
    actual,
    pending,
    projected,
    deferred,
    rent,
    debts,
    goals,
    scenarioDaily,
    evidence,
    review: review.items,
    readMe,
  };
}

// ── invariants: the rules the workbook states, checked on the package ───────
export function validateStaged(pkg) {
  const bad = [];
  const ids = new Set();
  const all = [
    ...pkg.accounts,
    ...pkg.actual,
    ...pkg.pending,
    ...pkg.projected,
    ...pkg.deferred,
    ...pkg.rent,
    ...pkg.debts,
    ...pkg.goals,
    ...pkg.scenarioDaily,
    ...Object.values(pkg.evidence).flat(),
  ];
  for (const r of all) {
    if (!r.stageId) bad.push(`a ${r.kind} record has no stable id`);
    else if (ids.has(r.stageId)) bad.push(`stage id ${r.stageId} is used twice`);
    ids.add(r.stageId);
    if (!r.sourceRef && r.kind !== 'evidence') bad.push(`${r.stageId} has no source reference`);
  }
  for (const r of [...pkg.projected, ...pkg.deferred]) if (r.paid !== false) bad.push(`${r.stageId} is marked paid`);
  for (const r of pkg.pending) if (r.deductAgain === true) bad.push(`${r.stageId} would be deducted again`);
  for (const r of pkg.accounts) if (r.excluded && r.countsTowardHouseholdCash) bad.push(`${r.stageId} is excluded but counted as household cash`);
  for (const g of pkg.goals) if (g.isCash) bad.push(`${g.stageId} treats a goal as cash`);
  for (const r of Object.values(pkg.evidence).flat()) {
    for (const k of ['amount', 'date', 'signedAmount']) if (k in r) bad.push(`${r.stageId} (evidence) carries a top-level ${k}`);
  }
  for (const r of pkg.actual) {
    if (r.incomeStatus === 'candidate' && (r.flags.includes('cash-app') || r.flags.includes('transfer') || r.flags.includes('unclassified')))
      bad.push(`${r.stageId} counts as income before it is matched`);
  }
  return bad;
}

// ── compare with the books already on this device (no writes) ───────────────
const ACCOUNT_HINTS = {
  'Personal Chase': {
    last4: '7206',
    confidence: 'documented',
    basis: "The workbook's source inventory lists Chase7206_Activity_20261029.xlsx for this account.",
  },
  'Poe Properties Chase': {
    last4: '3322',
    confidence: 'documented',
    basis: 'MONEY_HANDOFF.md: Chase 3322 is Poe Properties business checking (Darrell, 2026-11-05).',
  },
  'TLC Chase': {
    last4: '8168',
    confidence: 'inferred',
    basis: 'MONEY_HANDOFF.md names TLC Therapy Solutions 8168; whether that is "TLC Chase" or "TLC Mercury" is not stated.',
  },
};
const last4Of = (a) => {
  const f = String((a && a.fragment) || '').match(/\d{4}$/);
  if (f) return f[0];
  const m = String((a && (a.name || a.displayName || a.display_name)) || '').match(/(\d{4})\s*$/);
  return m ? m[1] : null;
};

// existing = { accounts: [{id, name, fragment}], transactions: [{id, accountId, date, amount, description}] }
// accountMap (optional) = { [workbook account name]: existing account id } once confirmed.
export function reconcileWithExisting(pkg, existing = {}, { accountMap = null } = {}) {
  const review = reviewList();
  const accts = existing.accounts || [];
  const txns = existing.transactions || [];
  const names = [...new Set(pkg.actual.map((r) => r.account).filter(Boolean))];
  const map = names.map((name) => {
    const confirmed = accountMap && accountMap[name] ? accts.find((a) => a.id === accountMap[name]) : null;
    if (confirmed) return { workbookAccount: name, accountId: confirmed.id, confirmed: true, basis: 'confirmed by you' };
    const hint = ACCOUNT_HINTS[name];
    const byDigits = hint ? accts.filter((a) => last4Of(a) === hint.last4) : [];
    if (byDigits.length === 1) return { workbookAccount: name, accountId: byDigits[0].id, confirmed: false, confidence: hint.confidence, basis: hint.basis };
    const byName = accts.filter((a) => norm(a.name || a.displayName).includes(norm(name)));
    if (byName.length === 1)
      return {
        workbookAccount: name,
        accountId: byName[0].id,
        confirmed: false,
        confidence: 'name',
        basis: "The account's name contains the workbook's account name.",
      };
    return { workbookAccount: name, accountId: null, confirmed: false, basis: 'No single account on this device matches.' };
  });
  const acctFor = Object.fromEntries(map.map((m) => [m.workbookAccount, m.accountId]));

  const pool = new Map(); // account|cents -> [{id, date, tok, used}]
  for (const t of txns) {
    if (!t || !t.accountId || !t.date) continue;
    const k = `${t.accountId}|${cents(t.amount)}`;
    const list = pool.get(k) || [];
    list.push({ id: t.id, date: String(t.date).slice(0, 10), tok: tokens(t.description || t.desc), used: false });
    pool.set(k, list);
  }
  const similar = (a, b) => {
    if (!a.size || !b.size) return false;
    let hit = 0;
    for (const t of a) if (b.has(t)) hit++;
    return hit / Math.min(a.size, b.size) >= 0.5;
  };
  const dayGap = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 86400000;

  const rows = [];
  const unmapped = new Map();
  for (const r of pkg.actual) {
    if (!r.date || r.amount == null) {
      rows.push({ stageId: r.stageId, match: 'unreadable' });
      continue;
    }
    const accountId = acctFor[r.account];
    if (!accountId) {
      unmapped.set(r.account, (unmapped.get(r.account) || 0) + 1);
      rows.push({ stageId: r.stageId, match: 'unmapped-account' });
      continue;
    }
    const list = (pool.get(`${accountId}|${cents(r.amount)}`) || []).filter((e) => !e.used);
    const tok = tokens(r.description);
    const sameDay = list.filter((e) => e.date === r.date);
    let hit = sameDay.find((e) => similar(tok, e.tok));
    let match = hit ? 'duplicate' : null;
    if (!hit && sameDay.length) {
      hit = sameDay[0];
      match = 'probable-duplicate';
    }
    if (!hit) {
      const near = list.filter((e) => dayGap(e.date, r.date) <= 2 && similar(tok, e.tok));
      if (near.length) {
        hit = near[0];
        match = 'probable-duplicate';
      }
    }
    if (hit) {
      hit.used = true; // one existing row answers for one workbook row
      rows.push({ stageId: r.stageId, match, existingId: hit.id });
      if (match === 'probable-duplicate')
        review.add({
          kind: 'probable-duplicate',
          refId: r.stageId,
          sheet: SHEET.actual,
          sourceRow: r.sourceRef.row,
          title: `${r.description} (${r.amount} on ${r.date})`,
          detail: `Same account and amount as an existing row ${hit.id}, but the day or the wording differs.`,
          candidates: [hit.id],
        });
    } else rows.push({ stageId: r.stageId, match: 'new' });
  }
  for (const [name, count] of unmapped) {
    review.add({
      kind: 'account-unmapped',
      severity: 'blocking',
      refId: `MAP-${stableHash(name)}`,
      title: `Which account on this device is "${name}"?`,
      detail: `${count} workbook rows cannot be compared until it is chosen.`,
    });
  }
  const counts = rows.reduce((o, r) => {
    o[r.match] = (o[r.match] || 0) + 1;
    return o;
  }, {});
  return { accountMap: map, rows, counts, review: review.items };
}

// ── the summary shown before anything is applied ────────────────────────────
export function summarizeStaged(pkg, recon = null) {
  const byAccount = {};
  for (const r of pkg.actual) {
    const a = byAccount[r.account] || (byAccount[r.account] = { account: r.account, rows: 0, from: null, to: null, net: 0 });
    a.rows += 1;
    if (r.date && (!a.from || r.date < a.from)) a.from = r.date;
    if (r.date && (!a.to || r.date > a.to)) a.to = r.date;
    a.net = round2(a.net + (r.amount || 0));
  }
  const reviewByKind = {};
  const all = pkg.review.concat(recon ? recon.review : []);
  for (const i of all) reviewByKind[i.kind] = (reviewByKind[i.kind] || 0) + 1;
  const bySeverity = all.reduce((o, i) => {
    o[i.severity] = (o[i.severity] || 0) + 1;
    return o;
  }, {});
  const evidenceRows = Object.fromEntries(Object.entries(pkg.evidence).map(([k, v]) => [k, v.length]));
  const dates = pkg.projected
    .map((p) => p.proposedDate)
    .filter(Boolean)
    .sort();
  return {
    fileName: pkg.fileName,
    counts: {
      accountSnapshots: pkg.accounts.length,
      actualRows: pkg.actual.length,
      pendingRows: pkg.pending.length,
      projectedRows: pkg.projected.length,
      projectedDecember: pkg.projected.filter((p) => p.horizon === 'december').length,
      projectedRecurring: pkg.projected.filter((p) => p.horizon === 'recurring').length,
      deferred: pkg.deferred.length,
      rentRows: pkg.rent.length,
      debts: pkg.debts.length,
      goals: pkg.goals.length,
      evidenceRows,
      evidenceTotal: Object.values(evidenceRows).reduce((s, n) => s + n, 0),
    },
    actualByAccount: Object.values(byAccount),
    projectedRange: dates.length ? { from: dates[0], to: dates[dates.length - 1] } : null,
    internalProjectedLegs: pkg.projected.filter((p) => p.flow === 'internal').length,
    transfersPaired: new Set(pkg.actual.map((r) => r.pairId).filter(Boolean)).size,
    incomeStatus: pkg.actual.reduce((o, r) => {
      o[r.incomeStatus] = (o[r.incomeStatus] || 0) + 1;
      return o;
    }, {}),
    balances: pkg.accounts.map((a) => ({
      account: a.account,
      entity: a.entity,
      balance: a.balance,
      asOf: a.asOf,
      freshness: a.freshness,
      verification: a.verification,
      excluded: a.excluded,
    })),
    review: { total: all.length, byKind: reviewByKind, bySeverity },
    reconcile: recon ? { counts: recon.counts, accountMap: recon.accountMap } : null,
    violations: validateStaged(pkg),
    applied: false, // nothing in this module writes to the books
  };
}
