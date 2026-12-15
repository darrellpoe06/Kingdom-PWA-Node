// money-workbook-staging.test.js — the staged dry run of a consolidated Money
// workbook (DR-1868). Every fixture here is SYNTHETIC: this repository is
// public, so no real balance, payee or amount from a family workbook is ever
// committed. The layout (sheet names, headers, rules) mirrors the workbook's
// own "Read Me" contract; the figures are made up.
import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import { readWorkbookSheets, stageWorkbook, validateStaged, reconcileWithExisting, summarizeStaged, EVIDENCE_SHEETS } from '../lib/money-workbook-staging.js';
import { memoryStagingStore, idbStagingStore } from '../lib/money-staging-store.js';

const TODAY = '2026-12-14';
const sheet = (rows) => XLSX.utils.aoa_to_sheet(rows);
function book(over = {}) {
  const S = {
    'Read Me for Claude': [
      ['Worksheet / rule', 'Meaning / implementation'],
      ['Purpose', 'Staging package only.'],
    ],
    Accounts: [
      ['Account', 'Entity', 'Available balance', 'As of', 'Status', 'Source / note'],
      ['Alpha Checking', 'Personal', 1000, '2026-12-14 05:25', 'Screenshot reported', 'Conversation'],
      ['Beta Business', 'Poe Properties', 500, '2026-12-13 06:34', 'Prior-day screenshot', 'Conversation'],
      ['Gamma', 'Excluded', null, null, 'Unknown', 'Never include in family available cash'],
      ['Reserve savings', 'Personal', null, null, 'Current unknown', 'Historical only'],
    ],
    'Actual bank activity': [
      [
        'Record ID',
        'Posting date',
        'Account',
        'Entity',
        'Description',
        'Category',
        'Signed amount',
        'Bank running balance',
        'Budget month',
        'Status',
        'Source',
        'Source row',
        'Import review',
      ],
      ['rec-001', '2026-11-05', 'Alpha Checking', 'Personal', 'Payroll deposit', 'Payroll', 2000, 3000, '2026-11', 'Posted', 'statement.pdf', 10, 'Review'],
      ['rec-002', '2026-11-06', 'Alpha Checking', 'Personal', 'Coffee shop', 'Food / review', -5, 2995, '2026-11', 'Posted', 'statement.pdf', 11, 'Review'],
      [
        'rec-003',
        '2026-11-06',
        'Alpha Checking',
        'Personal',
        'Cash App*Tenant One',
        'Cash App – confirm rental / transfer',
        450,
        null,
        '2026-11',
        'Posted',
        'statement.pdf',
        12,
        'Review',
      ],
      [
        'rec-004',
        '2026-11-07',
        'Alpha Checking',
        'Personal',
        'Mystery deposit',
        'Unclassified – review',
        75,
        null,
        '2026-11',
        'Posted',
        'statement.pdf',
        13,
        'Match obligation before import',
      ],
      [
        'rec-005',
        '2026-11-08',
        'Alpha Checking',
        'Personal',
        'Online transfer to CHK 2222',
        'Internal transfer – confirm pair',
        -700,
        null,
        '2026-11',
        'Posted',
        'statement.pdf',
        14,
        'Review',
      ],
      [
        'rec-006',
        '2026-11-08',
        'Beta Business',
        'Poe Properties',
        'Online transfer from CHK 1111',
        'Internal transfer – confirm pair',
        700,
        null,
        '2026-11',
        'Posted',
        'statement.pdf',
        15,
        'Review',
      ],
      [
        'rec-007',
        '2026-11-09',
        'Alpha Checking',
        'Personal',
        'Online transfer to savings',
        'Internal transfer – confirm pair',
        -40,
        null,
        '2026-11',
        'Posted',
        'statement.pdf',
        16,
        'Review',
      ],
      ['rec-008', '2026-11-10', 'Beta Business', 'Poe Properties', 'Lawn service', 'Utilities', -60, null, '2026-11', 'Posted', 'statement.pdf', 17, 'Review'],
      ['rec-009', '2026-11-10', 'Beta Business', 'Poe Properties', 'Lawn service', 'Utilities', -60, null, '2026-11', 'Posted', 'statement.pdf', 18, 'Review'],
    ],
    'Pending activity': [
      ['Date observed', 'Account', 'Entity', 'Description', 'Category', 'Signed amount', 'Status', 'Source', 'Budget month'],
      [
        '2026-12-14',
        'Alpha Checking',
        'Personal',
        'State payroll',
        'Payroll',
        2900,
        'Pending; included in available balance; do not deduct again',
        'screenshot',
        '2026-12',
      ],
      ['2026-12-14', 'Alpha Checking', 'Personal', 'Some store', 'Unclassified – review', -20, 'Pending', 'screenshot', '2026-12'],
    ],
    'December calendar': [
      [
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
        'Alpha Checking',
        'Beta Business',
        'Combined balance',
      ],
      [
        'DEC-001',
        '2026-12-15',
        'Alpha Checking',
        'Personal',
        'SPS',
        'Mortgage',
        0,
        300,
        'External',
        'Projected / conditional',
        'Planned | External',
        '2026-12',
        'plan.xlsx',
        700,
        500,
        1200,
      ],
      [
        'DEC-002',
        '2026-12-17',
        'Beta Business',
        'Poe Properties',
        'Transfer to personal',
        'Internal transfer – confirm pair',
        0,
        700,
        'Internal',
        'Projected / conditional',
        'Conditional',
        '2026-12',
        'plan.xlsx',
        700,
        -200,
        500,
      ],
      [
        'DEC-003',
        '2026-12-17',
        'Alpha Checking',
        'Personal',
        'Transfer from Beta',
        'Internal transfer – confirm pair',
        700,
        0,
        'Internal',
        'Projected / conditional',
        'Conditional',
        '2026-12',
        'plan.xlsx',
        1400,
        -200,
        1200,
      ],
    ],
    'Daily projection': [
      ['Date', 'External income $', 'External expense $', 'Alpha Checking', 'Combined balance', 'Personal cushion gap', 'Status'],
      ['2026-12-15', 0, 300, 700, 1200, 300, 'Conditional; cushion shortfall'],
    ],
    'Deferred obligations': [
      ['December day', 'Account', 'Item', 'Inflow ($)', 'Outflow ($)', 'Status / assumption', 'Source', 'Status'],
      [24, 'Alpha Checking', 'Gifts', 0, 500, 'Cash on hold', 'plan.xlsx', 'Held; not paid; approval required'],
    ],
    'Recurring Jan-Mar': [
      ['Projected date', 'Account', 'Entity', 'Description', 'Category', 'Inflow', 'Outflow', 'Budget month', 'Status', 'Source'],
      ['2027-01-01', 'Alpha Checking', 'Personal', 'Streaming', 'Subscription', 0, 15, '2027-01', 'Tentative recurrence; date and amount verify', 'plan'],
    ],
    'Rent ledger': [
      ['Property', 'Tenant', 'Rent charge', 'Tenant rent received', 'Section 8 allocated', 'Sanitary charge', 'Notes', 'Budget month', 'Status', 'Source'],
      ['10 Elm', 'Unknown', 1000, 800, 0, 50, 'Cash App Dec 5', '2026-12', 'Receipt evidence; reconcile bank', 'conv'],
      ['12 Oak', 'Tenant Two', 1200, 700, 500, null, 'Section 8 split provisional', '2026-12', 'Receipt evidence; reconcile bank', 'conv'],
    ],
    'Debt register': [
      ['Creditor', 'Entity', 'Principal / balance', 'Minimum / planned payment', 'APR decimal', 'Due date text', 'Notes', 'Source', 'Status'],
      ['SPS 440', 'Poe Properties', 21000, 300, 0.0325, 'Dec 15', 'Personal funding', 'conv', 'Reported; refresh balance'],
      ['Mystery Card', 'Personal', null, null, null, null, null, 'conv', 'Reported'],
    ],
    Goals: [
      ['Goal', 'Amount', 'Status', 'Source'],
      ['Reserve target', 10000, 'Goal only', 'User'],
    ],
    'Needs Review': [
      ['Issue', 'Conflicting or missing detail', 'Resolution required'],
      ['Current cash', 'Balances are screenshots', 'Refresh before payment'],
    ],
    'Receipts evidence': [
      ['Income', 'Amount $', 'Date / timing', 'Status', 'Already in opening cash $', 'Source', 'Source workbook', 'Import treatment'],
      ['Tenant One rent', 450, 'Dec 1', 'Received', null, 'user', 'plan.xlsx', 'Evidence only; reconcile, do not sum with bank activity'],
    ],
    'Statement evidence': [
      ['Source', 'Text line', 'Date', 'Description', 'Signed amount', 'Section'],
      ['statement.pdf', 66, '2026-10-26', 'Old deposit', 414.96, 'deposits'],
    ],
    'Workbook evidence archive': [
      ['Original worksheet', 'Occurrence within sheet', 'Raw row JSON (not importable)', 'Source locations'],
      ['Sheet1', 1, '["DEBIT","2026-10-29","x",-5]', 'old.xlsx!Sheet1:2'],
      ['Sheet1', 2, '["DEBIT","2026-10-29","x",-5]', 'old.xlsx!Sheet1:3'],
    ],
    'Source inventory': [
      ['File', 'Type', 'Rows read', 'Status'],
      ['old.xlsx', 'Workbook evidence', 2, 'Read'],
    ],
    ...over,
  };
  const wb = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(S)) if (rows) XLSX.utils.book_append_sheet(wb, sheet(rows), name);
  return wb;
}
const stage = (over, opts = {}) => stageWorkbook(readWorkbookSheets(XLSX, book(over)), { fileName: 'fixture.xlsx', today: TODAY, ...opts });

describe('identity, notes and sources are kept', () => {
  const pkg = stage();
  it('keeps the workbook Record ID as the stable id, with description, source file and row', () => {
    const r = pkg.actual.find((x) => x.stageId === 'rec-002');
    expect(r).toMatchObject({ description: 'Coffee shop', category: 'Food / review', source: 'statement.pdf', amount: -5, date: '2026-11-06' });
    expect(r.sourceRef).toMatchObject({ sheet: 'Actual bank activity', row: 3, sourceRow: 11 });
  });
  it('keeps notes verbatim on projected, deferred, rent and debt rows', () => {
    expect(pkg.projected.find((p) => p.stageId === 'DEC-001').notes).toBe('Planned | External');
    expect(pkg.deferred[0]).toMatchObject({ assumption: 'Cash on hold', approvalRequired: true });
    expect(pkg.rent[1].notes).toBe('Section 8 split provisional');
    expect(pkg.debts[0].notes).toBe('Personal funding');
  });
  it("keeps the workbook's own Needs Review rows as open, blocking review items", () => {
    const wb = pkg.review.filter((i) => i.kind === 'workbook-review' && i.sheet === 'Needs Review');
    expect(wb).toHaveLength(1);
    expect(wb[0]).toMatchObject({ severity: 'blocking', status: 'open', title: 'Current cash', proposed: 'Refresh before payment' });
  });
  it('is deterministic: the same workbook stages to the same package and ids', () => {
    expect(JSON.stringify(stage())).toBe(JSON.stringify(stage()));
  });
});

describe('what a number is', () => {
  const pkg = stage();
  it('a bank running balance is never read as the amount', () => {
    const r = pkg.actual.find((x) => x.stageId === 'rec-001');
    expect(r.amount).toBe(2000);
    expect(r.runningBalance).toBe(3000);
  });
  it('a blank cell is unknown, never zero', () => {
    expect(pkg.debts[1]).toMatchObject({ balance: null, minimumPayment: null, apr: null });
    expect(pkg.accounts.find((a) => a.account === 'Reserve savings').balance).toBeNull();
  });
  it("balances are dated snapshots: today's report is not live, yesterday's is outdated, none is verified", () => {
    const by = Object.fromEntries(pkg.accounts.map((a) => [a.account, a]));
    expect(by['Alpha Checking'].freshness).toBe('same-day-report');
    expect(by['Beta Business'].freshness).toBe('outdated');
    expect(pkg.accounts.every((a) => a.verification === 'unverified')).toBe(true);
    expect(pkg.review.some((i) => i.kind === 'balance-outdated' && /Beta Business/.test(i.title))).toBe(true);
  });
  it('the reserve goal is a goal, not cash', () => {
    expect(pkg.goals[0]).toMatchObject({ goal: 'Reserve target', amount: 10000, isCash: false });
  });
});

describe('entities', () => {
  const pkg = stage();
  it('Christiana is excluded and never counts toward household cash', () => {
    const c = pkg.accounts.find((a) => a.account === 'Gamma');
    expect(c).toMatchObject({ excluded: true, countsTowardHouseholdCash: false });
  });
  it('a rental mortgage paid from personal funds is proposed as a Poe Properties expense, for review', () => {
    const sps = pkg.projected.find((p) => p.stageId === 'DEC-001');
    expect(sps).toMatchObject({ fundingEntity: 'Personal', economicEntity: 'Poe Properties' });
    expect(pkg.review.some((i) => i.kind === 'entity-differs' && i.refId === 'DEC-001')).toBe(true);
  });
  it("an actual row's economic owner stays unknown (null), not assumed equal to its funding account", () => {
    expect(pkg.actual.every((r) => r.economicEntity === null)).toBe(true);
  });
});

describe('income, Cash App and transfers', () => {
  const pkg = stage();
  const by = (id) => pkg.actual.find((x) => x.stageId === id);
  it('only an unflagged credit is a candidate for income; Cash App, transfers and unclassified wait', () => {
    expect(by('rec-001').incomeStatus).toBe('candidate');
    expect(by('rec-003').incomeStatus).toBe('excluded-until-matched');
    expect(by('rec-004').incomeStatus).toBe('excluded-until-matched');
    expect(by('rec-006').incomeStatus).toBe('excluded-until-matched');
    expect(by('rec-002').incomeStatus).toBe('not-income');
  });
  it('a Cash App row goes to review with the matching tenant receipt as a candidate, never auto-matched', () => {
    const i = pkg.review.find((x) => x.kind === 'cash-app' && x.refId === 'rec-003');
    expect(i.candidates).toHaveLength(1);
    expect(i.candidates[0]).toMatch(/^EVD-/);
    expect(by('rec-003').flags).not.toContain('transfer');
  });
  it('a debit and the equal credit in another account within three days pair as one transfer; the rest are asked about', () => {
    expect(by('rec-005').pairId).toBeTruthy();
    expect(by('rec-005').pairId).toBe(by('rec-006').pairId);
    const open = pkg.review.filter((i) => i.kind === 'transfer-unpaired').map((i) => i.refId);
    expect(open).toEqual(['rec-007']);
  });
  it('unclassified rows and "match obligation" rows are queued', () => {
    expect(pkg.review.some((i) => i.kind === 'classification' && i.refId === 'rec-004')).toBe(true);
    expect(pkg.review.some((i) => i.kind === 'match-obligation' && i.refId === 'rec-004')).toBe(true);
  });
});

describe('repeats and duplicate ids', () => {
  it('identical rows with their own Record IDs are both kept and named', () => {
    const pkg = stage();
    expect(pkg.actual.filter((r) => r.description === 'Lawn service')).toHaveLength(2);
    expect(pkg.review.some((i) => i.kind === 'repeat' && i.candidates.length === 2)).toBe(true);
  });
  it('identical rows with NO Record ID get distinct, stable ids (a legitimate repeat survives)', () => {
    const rows = [
      [
        'Record ID',
        'Posting date',
        'Account',
        'Entity',
        'Description',
        'Category',
        'Signed amount',
        'Bank running balance',
        'Budget month',
        'Status',
        'Source',
        'Source row',
        'Import review',
      ],
      [null, '2026-11-10', 'Alpha Checking', 'Personal', 'Bus fare', 'Other', -2, null, '2026-11', 'Posted', 's', 1, 'Review'],
      [null, '2026-11-10', 'Alpha Checking', 'Personal', 'Bus fare', 'Other', -2, null, '2026-11', 'Posted', 's', 2, 'Review'],
    ];
    const a = stage({ 'Actual bank activity': rows }).actual;
    expect(a).toHaveLength(2);
    expect(a[0].stageId).not.toBe(a[1].stageId);
    expect(a[1].stageId.startsWith(a[0].stageId)).toBe(true);
    expect(stage({ 'Actual bank activity': rows }).actual.map((r) => r.stageId)).toEqual(a.map((r) => r.stageId));
  });
  it('a Record ID used twice is a blocking conflict; both rows are kept', () => {
    const rows = [
      ['Record ID', 'Posting date', 'Account', 'Entity', 'Description', 'Category', 'Signed amount'],
      ['dup', '2026-11-10', 'Alpha Checking', 'Personal', 'A', 'Other', -2],
      ['dup', '2026-11-11', 'Alpha Checking', 'Personal', 'B', 'Other', -3],
    ];
    const pkg = stage({ 'Actual bank activity': rows });
    expect(pkg.actual).toHaveLength(2);
    expect(pkg.review.find((i) => i.kind === 'duplicate-record-id').severity).toBe('blocking');
    expect(validateStaged(pkg)).toEqual([]);
  });
});

describe('pending, projected and evidence stay out of the actuals', () => {
  const pkg = stage();
  it('a pending item already in the available balance is never deducted again; an unclear one is asked about', () => {
    expect(pkg.pending[0]).toMatchObject({ reflectedInAvailableBalance: true, deductAgain: false });
    expect(pkg.pending[1]).toMatchObject({ reflectedInAvailableBalance: null, deductAgain: null });
    expect(pkg.review.some((i) => i.kind === 'pending-unconfirmed')).toBe(true);
  });
  it('every projected and deferred record is unpaid; internal legs are marked; scenario balances stay scenario', () => {
    expect([...pkg.projected, ...pkg.deferred].every((r) => r.paid === false)).toBe(true);
    expect(pkg.projected.filter((p) => p.flow === 'internal').map((p) => p.stageId)).toEqual(['DEC-002', 'DEC-003']);
    expect(pkg.projected[0].scenario).toMatchObject({ 'Alpha Checking': 700, 'Combined balance': 1200 });
    const rec = pkg.projected.find((p) => p.horizon === 'recurring');
    expect(rec).toMatchObject({ estimate: true, paid: false, proposedDate: '2027-01-01' });
  });
  it('evidence sheets are kept whole under `fields`, with no top-level amount or date, and none leaks into the actuals', () => {
    for (const name of EVIDENCE_SHEETS) expect(pkg.evidence[name]).toBeDefined();
    const e = pkg.evidence['Statement evidence'][0];
    expect(e.fields).toMatchObject({ Description: 'Old deposit', 'Signed amount': 414.96 });
    expect('amount' in e).toBe(false);
    expect(pkg.actual.some((r) => r.description === 'Old deposit')).toBe(false);
    expect(pkg.evidence['Workbook evidence archive']).toHaveLength(2); // exact repeats kept by occurrence
    expect(new Set(pkg.evidence['Workbook evidence archive'].map((x) => x.stageId)).size).toBe(2);
  });
});

describe('the invariants are proven to catch', () => {
  it('a clean staging has no violations', () => expect(validateStaged(stage())).toEqual([]));
  it('catches a projected row marked paid, a pending row deducted again, a counted exclusion, a goal as cash, evidence with an amount, early income', () => {
    const p = stage();
    p.projected[0].paid = true;
    p.pending[0].deductAgain = true;
    p.accounts.find((a) => a.excluded).countsTowardHouseholdCash = true;
    p.goals[0].isCash = true;
    p.evidence['Statement evidence'][0].amount = 5;
    p.actual.find((r) => r.stageId === 'rec-003').incomeStatus = 'candidate';
    const v = validateStaged(p).join('\n');
    for (const needle of [
      'is marked paid',
      'deducted again',
      'excluded but counted',
      'goal as cash',
      'top-level amount',
      'counts as income before it is matched',
    ])
      expect(v).toContain(needle);
  });
});

describe('a file that is not the full workbook', () => {
  it('a missing worksheet is a blocking review item, not a crash', () => {
    const pkg = stage({ 'Debt register': null });
    expect(pkg.debts).toEqual([]);
    expect(pkg.review.find((i) => i.kind === 'missing-sheet' && i.sheet === 'Debt register').severity).toBe('blocking');
  });
  it('an unreadable date or a missing amount is flagged and kept, never guessed', () => {
    const rows = [
      ['Record ID', 'Posting date', 'Account', 'Entity', 'Description', 'Category', 'Signed amount'],
      ['bad', 'next Tuesday', 'Alpha Checking', 'Personal', 'X', 'Other', null],
    ];
    const pkg = stage({ 'Actual bank activity': rows });
    expect(pkg.actual[0]).toMatchObject({ date: null, amount: null, incomeStatus: 'unknown' });
    expect(pkg.review.filter((i) => i.kind === 'bad-field')).toHaveLength(2);
  });
});

describe('comparing with the books already on the device (read only)', () => {
  const pkg = stage();
  const accounts = [
    { id: 'a-alpha', name: 'Alpha Checking' },
    { id: 'a-beta', name: 'Beta Business' },
  ];
  it('the same account, day, amount and wording is a duplicate; same money different wording is only probable and goes to review', () => {
    const txns = [
      { id: 't1', accountId: 'a-alpha', date: '2026-11-06', amount: -5, description: 'COFFEE SHOP #12' },
      { id: 't2', accountId: 'a-alpha', date: '2026-11-05', amount: 2000, description: 'ACME CORP DIRECT DEP' },
    ];
    const r = reconcileWithExisting(pkg, { accounts, transactions: txns });
    const m = Object.fromEntries(r.rows.map((x) => [x.stageId, x]));
    expect(m['rec-002']).toMatchObject({ match: 'duplicate', existingId: 't1' });
    expect(m['rec-001']).toMatchObject({ match: 'probable-duplicate', existingId: 't2' });
    expect(r.review.some((i) => i.kind === 'probable-duplicate' && i.refId === 'rec-001')).toBe(true);
    expect(m['rec-004'].match).toBe('new');
  });
  it('one existing row answers for one workbook row, so a genuine twin is not swallowed', () => {
    const txns = [{ id: 'l1', accountId: 'a-beta', date: '2026-11-10', amount: -60, description: 'Lawn service' }];
    const r = reconcileWithExisting(pkg, { accounts, transactions: txns });
    const lawn = r.rows
      .filter((x) => x.stageId === 'rec-008' || x.stageId === 'rec-009')
      .map((x) => x.match)
      .sort();
    expect(lawn).toEqual(['duplicate', 'new']);
  });
  it('an account with no single match on this device is asked about once, and its rows are not compared', () => {
    const r = reconcileWithExisting(pkg, { accounts: [], transactions: [] });
    expect(r.counts['unmapped-account']).toBe(pkg.actual.length);
    expect(r.review.filter((i) => i.kind === 'account-unmapped')).toHaveLength(2);
  });
  it('a confirmed account choice outranks a proposal', () => {
    const r = reconcileWithExisting(pkg, { accounts, transactions: [] }, { accountMap: { 'Alpha Checking': 'a-beta' } });
    expect(r.accountMap.find((m) => m.workbookAccount === 'Alpha Checking')).toMatchObject({ accountId: 'a-beta', confirmed: true });
  });
  it('comparing writes nothing: the package and the inputs are unchanged', () => {
    const before = JSON.stringify(pkg);
    const txns = [{ id: 't1', accountId: 'a-alpha', date: '2026-11-06', amount: -5, description: 'Coffee shop' }];
    const snap = JSON.stringify(txns);
    reconcileWithExisting(pkg, { accounts, transactions: txns });
    expect(JSON.stringify(pkg)).toBe(before);
    expect(JSON.stringify(txns)).toBe(snap);
  });
});

describe('the summary shown before anything is applied', () => {
  it('counts every kind, keeps evidence apart, and says nothing was applied', () => {
    const pkg = stage();
    const s = summarizeStaged(pkg, reconcileWithExisting(pkg, { accounts: [], transactions: [] }));
    expect(s.applied).toBe(false);
    expect(s.counts).toMatchObject({
      accountSnapshots: 4,
      actualRows: 9,
      pendingRows: 2,
      projectedDecember: 3,
      projectedRecurring: 1,
      deferred: 1,
      rentRows: 2,
      debts: 2,
      goals: 1,
    });
    expect(s.counts.evidenceTotal).toBe(1 + 1 + 2 + 1);
    expect(s.internalProjectedLegs).toBe(2);
    expect(s.transfersPaired).toBe(1);
    expect(s.violations).toEqual([]);
    expect(s.actualByAccount.find((a) => a.account === 'Alpha Checking')).toMatchObject({ rows: 6, from: '2026-11-05', to: '2026-11-09' });
    expect(s.review.total).toBeGreaterThan(0);
  });
});

describe('the device-only store', () => {
  it('saves, loads a copy, and clears; with no IndexedDB it falls back to memory', async () => {
    const st = memoryStagingStore();
    const pkg = stage();
    await st.save(pkg);
    const back = await st.load();
    expect(back).toEqual(pkg);
    expect(back).not.toBe(pkg);
    await st.clear();
    expect(await st.load()).toBeNull();
    expect(idbStagingStore(null).kind).toBe('memory');
  });
});
