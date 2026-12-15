// =============================================================================
// money-review-report — the one summary for approval, and the full review file
// =============================================================================
// DR-1883, on top of DR-1868. Pure. Takes a staged package (the workbook, kept
// whole), the comparison with the records on THIS device, and those records, and
// says: what would be added, what is already there, what conflicts, what cannot
// be compared yet, and what is unresolved. It applies nothing and `readyToApply`
// is false until every blocker here is cleared by a person.
//
// The report text carries the workbook's own descriptions, notes and source
// rows, so Darrell never re-explains a record. It is built on the device and
// downloaded from the device; it is never written to the repository.
// =============================================================================

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// A staged debt is "already there" when an existing debt carries the same
// creditor name (either contains the other, digits kept so "FSB 5312" and
// "FSB 5342" stay two loans).
export function compareDebts(pkg, existingDebts = []) {
  const names = existingDebts.map((d) => norm(d.name || d.creditor || d.label)).filter(Boolean);
  let duplicates = 0;
  const additions = [];
  for (const d of pkg.debts) {
    const n = norm(d.creditor);
    const hit =
      n &&
      names.some((e) => e === n || (e.length > 3 && (e.includes(n) || n.includes(e)) && (e.match(/\d+/g) || []).join() === (n.match(/\d+/g) || []).join()));
    if (hit) duplicates += 1;
    else additions.push(d.creditor);
  }
  return { total: pkg.debts.length, duplicates, additions: additions.length, additionNames: additions };
}

export function buildApprovalSummary(pkg, recon, existing = {}) {
  const rc = (recon && recon.counts) || {};
  const accountMap = (recon && recon.accountMap) || [];
  const mapped = accountMap.filter((m) => m.accountId);
  const confirmed = accountMap.filter((m) => m.confirmed);
  const review = pkg.review.concat(recon ? recon.review : []);
  const bySeverity = review.reduce((o, i) => {
    o[i.severity] = (o[i.severity] || 0) + 1;
    return o;
  }, {});
  const transactions = {
    total: pkg.actual.length,
    additions: rc.new || 0,
    duplicates: rc.duplicate || 0,
    conflicts: rc['probable-duplicate'] || 0,
    notComparedYet: (rc['unmapped-account'] || 0) + (rc.unreadable || 0),
  };
  const debts = compareDebts(pkg, existing.debts || []);
  const accounts = {
    snapshots: pkg.accounts.length,
    mappedToYourAccounts: mapped.length,
    confirmedByYou: confirmed.length,
    verified: pkg.accounts.filter((a) => a.verification === 'verified').length,
    outdated: pkg.accounts.filter((a) => a.freshness === 'outdated').length,
    unknown: pkg.accounts.filter((a) => a.balance == null).length,
    note: `Balances are snapshots, never transactions. ${pkg.accounts.filter((a) => a.verification === 'verified').length} verified, ${pkg.accounts.filter((a) => a.freshness === 'outdated').length} outdated, ${pkg.accounts.filter((a) => a.balance == null).length} unknown.`,
  };
  const heldBack = {
    projected: pkg.projected.length,
    deferred: pkg.deferred.length,
    rent: pkg.rent.length,
    goals: pkg.goals.length,
    pending: pkg.pending.length,
    evidenceRows: Object.values(pkg.evidence).reduce((s, v) => s + v.length, 0),
    note: 'Projected, deferred, rent, goals and pending items are kept separate from actual transactions and are not counted as additions. The evidence archive is never imported as transactions.',
  };
  const blockers = [];
  if (!recon) blockers.push('The workbook has not been compared with the records on this device yet.');
  if (recon && !confirmed.length) blockers.push('No workbook account has been confirmed as one of your accounts.');
  if (transactions.notComparedYet) blockers.push(`${transactions.notComparedYet} workbook rows cannot be compared until their account is matched.`);
  if (bySeverity.blocking) blockers.push(`${bySeverity.blocking} blocking items need an answer.`);
  blockers.push('A verified backup of the records an import would change has not been confirmed.');
  return {
    transactions,
    debts,
    accounts,
    heldBack,
    unresolved: { total: review.length, ...bySeverity },
    blockers,
    readyToApply: false,
    applied: false,
  };
}

export function approvalLines(s) {
  const t = s.transactions;
  return [
    `Transactions (${t.total} in the workbook): ${t.additions} would be added, ${t.duplicates} already in your books, ${t.conflicts} possible duplicates to decide, ${t.notComparedYet} not compared yet.`,
    `Debts (${s.debts.total}): ${s.debts.additions} would be added, ${s.debts.duplicates} already recorded.`,
    `Accounts: ${s.accounts.snapshots} balance snapshots, ${s.accounts.mappedToYourAccounts} matched to one of your accounts (proposed), ${s.accounts.confirmedByYou} confirmed by you. ${s.accounts.note}`,
    `Kept separate, not additions: ${s.heldBack.projected} projected, ${s.heldBack.deferred} deferred, ${s.heldBack.rent} rent rows, ${s.heldBack.goals} goals, ${s.heldBack.pending} pending, ${s.heldBack.evidenceRows} evidence rows.`,
    `Unresolved review items: ${s.unresolved.total} (${s.unresolved.blocking || 0} blocking, ${s.unresolved.review || 0} to review, ${s.unresolved.info || 0} for information).`,
  ];
}

const KIND_TITLE = {
  'workbook-review': 'Concerns the workbook raised itself',
  'balance-unknown': 'Missing: balance unknown',
  'balance-outdated': 'Outdated balances',
  'entity-differs': 'Conflict: funding entity differs from who owes it',
  'entity-unverified': 'Missing: which entity owes this',
  'unknown-tenant': 'Missing: tenant not identified',
  'probable-duplicate': 'Possible duplicates of rows already in your books',
  'account-unmapped': 'Accounts to match',
  'transfer-unpaired': 'Transfers with no matching leg',
  'cash-app': 'Cash App rows to match',
  provisional: 'Provisional items',
  'pending-unconfirmed': 'Pending items to confirm',
  classification: 'Needs a category',
  'match-obligation': 'Match to a recurring obligation',
};
const ORDER = Object.keys(KIND_TITLE);
const money = (n) => (n == null ? '' : String(n));

export function buildReviewReport(pkg, recon, existing = {}, { generatedAt = new Date() } = {}) {
  const s = buildApprovalSummary(pkg, recon, existing);
  const L = [];
  const w = (x = '') => L.push(x);
  w('# Poe FOS Money workbook: staged review (private)');
  w();
  w(
    `Workbook: ${pkg.fileName}. Built ${generatedAt.toISOString().slice(0, 16).replace('T', ' ')} UTC on this device. Nothing here has been applied. Keep this file private.`
  );
  w();
  w('## For your approval');
  for (const l of approvalLines(s)) w(`- ${l}`);
  w();
  w('Not ready to apply:');
  for (const b of s.blockers) w(`- ${b}`);
  w();
  w('## Account balances in the workbook (none verified)');
  for (const a of pkg.accounts) {
    w(
      `- ${a.account} (${a.entity}): ${money(a.balance) || 'unknown'} as of ${a.asOf || 'unknown'}; ${a.freshness}; ${a.verification}; counts toward household cash: ${a.countsTowardHouseholdCash}; note: ${a.statusNote || ''}; source: ${a.source || ''} [${a.sourceRef.sheet} row ${a.sourceRef.row}]`
    );
  }
  w();
  w('## Debts as the workbook records them');
  for (const d of pkg.debts) {
    w(
      `- ${d.creditor} (${d.entity}): balance ${money(d.balance) || 'unknown'}; minimum ${money(d.minimumPayment) || 'unknown'}; due ${d.dueText || 'unknown'}; status ${d.status || ''}; notes: ${d.notes || ''}; source: ${d.source || ''} [${d.sourceRef.sheet} row ${d.sourceRef.row}]`
    );
  }
  w();
  w('## Rent rows as the workbook records them');
  for (const r of pkg.rent) {
    w(
      `- ${r.property} / ${r.tenant || 'tenant not named'}: rent ${money(r.rentCharge)}, received ${money(r.tenantRentReceived)}, Section 8 ${money(r.section8Allocated)}, sanitation ${money(r.sanitaryCharge)}; ${r.budgetMonth}; notes: ${r.notes || ''} [${r.sourceRef.sheet} row ${r.sourceRef.row}]`
    );
  }
  w();
  const all = pkg.review.concat(recon ? recon.review : []);
  const by = {};
  for (const i of all) (by[i.kind] || (by[i.kind] = [])).push(i);
  w('## Conflicts, missing information and items to decide');
  w();
  for (const k of ORDER.concat(Object.keys(by).filter((x) => !ORDER.includes(x)))) {
    const items = by[k];
    if (!items || !items.length) continue;
    w(`### ${KIND_TITLE[k] || k} (${items.length})`);
    w();
    for (const i of items) {
      w(`- [${i.severity}] ${i.title}${i.detail ? ` — ${i.detail}` : ''} (${i.sheet || ''} row ${i.sourceRow == null ? '' : i.sourceRow}; ${i.id})`);
    }
    w();
  }
  return L.join('\n');
}
