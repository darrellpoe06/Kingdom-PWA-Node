// =============================================================================
// money-review-decisions — the answers to the staged workbook's review items,
// and the two checks that must pass before anyone proposes an import (DR-1967)
// =============================================================================
// Pure functions plus a device-only store. Nothing here writes to the books.
//   assessBooks    can the comparison be trusted? "0 already in your books" is only
//                  evidence of "new" when the saved records are loaded and real.
//   buildDecisionItems / decisionStatus   what needs an answer, and how many remain.
//   backupCoverage which records an import would change, and what protects them.
// =============================================================================

export const DECISIONS_VERSION = 1;
export const DECISIONS_DB = 'poe-money-review-decisions';
const STORE = 'decisions';
const KEY = 'latest';
const STALE_DAYS = 45;

const dayOf = (s) => String(s || '').slice(0, 10);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

/** Can the saved records be compared with the workbook, and what should the screen say? */
export function assessBooks(data, { loaded = true, demo = false, today = null } = {}) {
  const accounts = Array.isArray(data && data.accounts) ? data.accounts.length : 0;
  const txns = Array.isArray(data && data.transactions) ? data.transactions.filter((t) => t && t.date) : [];
  const dates = txns.map((t) => dayOf(t.date)).sort();
  const oldest = dates[0] || null;
  const newest = dates[dates.length - 1] || null;
  const base = { accounts, transactions: txns.length, oldest, newest, warnings: [] };
  if (demo) return { ...base, state: 'demo', canCompare: false, headline: 'These are demo records, not yours. Nothing can be compared.' };
  if (!loaded)
    return {
      ...base,
      state: 'not-loaded',
      canCompare: false,
      headline: 'Your saved records have not finished loading. Nothing can be compared yet; "0 already in your books" would mean nothing.',
    };
  if (!accounts || !txns.length)
    return {
      ...base,
      state: 'empty',
      canCompare: false,
      headline: `This device holds ${accounts} account(s) and ${txns.length} transaction(s). With nothing to compare against, every workbook row would look new. The comparison is withheld.`,
    };
  const warnings = [];
  if (today && newest && daysBetween(newest, today) > STALE_DAYS)
    warnings.push(
      `Your saved records end on ${newest}, ${daysBetween(newest, today)} days before today. Newer workbook rows cannot already be in them, so a "new" result for those rows is not proof they are missing elsewhere.`
    );
  return {
    ...base,
    warnings,
    state: 'ready',
    canCompare: true,
    headline: `Compared with ${accounts} account(s) and ${txns.length} transaction(s) saved on this device (${oldest} to ${newest}).`,
  };
}

/** Everything that needs the owner's answer, in the order it is asked. */
export function buildDecisionItems(pkg, recon, data = {}) {
  const txById = new Map((data.transactions || []).map((t) => [t.id, t]));
  const actualByStage = new Map(pkg.actual.map((r) => [r.stageId, r]));
  const accounts = ((recon && recon.accountMap) || []).map((m) => ({
    id: `acct:${m.workbookAccount}`,
    workbookAccount: m.workbookAccount,
    proposed: m.accountId,
    basis: m.basis,
  }));
  const duplicates = ((recon && recon.review) || [])
    .concat(pkg.review)
    .filter((i) => i.kind === 'probable-duplicate')
    .map((i) => {
      const row = actualByStage.get(i.refId) || {};
      const hit = (i.candidates || []).map((id) => txById.get(id)).find(Boolean) || null;
      return { id: i.id, title: i.title, detail: i.detail, row, existing: hit };
    });
  const blocking = pkg.review
    .filter((i) => i.severity === 'blocking')
    .map((i) => ({ id: i.id, title: i.title, detail: i.detail, sheet: i.sheet, sourceRow: i.sourceRow }));
  return { accounts, duplicates, blocking };
}

export const BLOCKING_CHOICES = [
  ['as-written', 'The workbook is right as written'],
  ['correct', 'It is wrong or incomplete: my correction is below'],
  ['hold', 'Keep everything it touches out of the import'],
];
export const DUPLICATE_CHOICES = [
  ['same', 'The same record: skip the workbook row'],
  ['different', 'A different record: keep the workbook row as new'],
];

export const emptyDecisions = () => ({ version: DECISIONS_VERSION, accountMap: {}, answers: {}, savedAt: null });

/** Pure: the next decisions with one answer (or account choice) set. */
export function setAnswer(dec, id, value) {
  return { ...dec, answers: { ...dec.answers, [id]: { ...(dec.answers[id] || {}), ...value } } };
}
export function setAccount(dec, workbookAccount, accountId) {
  const accountMap = { ...dec.accountMap };
  if (accountId) accountMap[workbookAccount] = accountId;
  else delete accountMap[workbookAccount];
  return { ...dec, accountMap };
}

/** A blocking answer counts only when it is complete: "correct" needs the correction text. */
export function isAnswered(kind, a) {
  if (!a || !a.choice) return false;
  if (kind === 'blocking' && a.choice === 'correct') return !!String(a.note || '').trim();
  return true;
}

export function decisionStatus(items, dec) {
  const accountsDone = items.accounts.filter((a) => dec.accountMap[a.workbookAccount]).length;
  const dupDone = items.duplicates.filter((d) => isAnswered('duplicate', dec.answers[d.id])).length;
  const blockDone = items.blocking.filter((b) => isAnswered('blocking', dec.answers[b.id])).length;
  const open = items.accounts.length - accountsDone + (items.duplicates.length - dupDone) + (items.blocking.length - blockDone);
  return {
    accounts: { total: items.accounts.length, done: accountsDone },
    duplicates: { total: items.duplicates.length, done: dupDone },
    blocking: { total: items.blocking.length, done: blockDone },
    open,
    allAnswered: open === 0,
  };
}

// ── backup coverage ─────────────────────────────────────────────────────────
// The collections an import would change, and the device copy's counts for them.
export const IMPORT_KEYS = ['accounts', 'transactions', 'debts'];

/**
 * What would an import change, is each collection inside the device copy, and has a
 * verified copy been made that still matches what is on screen? The verdict is
 * never "ready": the device cannot list rows that live only in the NAS database.
 */
export function backupCoverage(pkg, recon, data = {}, { verifiedExport = null, synced = false } = {}) {
  const rc = (recon && recon.counts) || {};
  const held = { accounts: (data.accounts || []).length, transactions: (data.transactions || []).length, debts: (data.debts || []).length };
  const touches = {
    accounts: 0, // the import adds transactions only; it never creates or edits an account
    transactions: rc.new || 0,
    debts: 0,
  };
  const rows = IMPORT_KEYS.map((key) => {
    const exported = verifiedExport && verifiedExport.counts ? verifiedExport.counts[key] : null;
    return {
      key,
      wouldChange: touches[key],
      deviceHolds: held[key],
      inDeviceCopy: exported != null,
      copyMatchesScreen: exported != null && exported === held[key],
    };
  });
  const reasons = [];
  if (!verifiedExport) reasons.push('No verified encrypted copy has been made in this session. Make one in "Your money records" above first.');
  else if (rows.some((r) => !r.copyMatchesScreen)) reasons.push('The records on screen changed after the last verified copy. Make a new one.');
  if (!synced)
    reasons.push(
      'This device is not signed in to the synced records, so the transactions on screen may not be everything the database holds. Sign in and let the records finish loading, then make the copy.'
    );
  const copyOk = !!verifiedExport && rows.every((r) => r.copyMatchesScreen);
  return {
    protectsDeviceHeldRecords: copyOk,
    // The import only ADDS transactions and can remove exactly those: the copy plus the one-tap undo
    // cover every record it can change. A full database dump is still the only copy of everything else.
    protectsAllRecords: copyOk && !!synced,
    rows,
    reasons,
    readyToApply: copyOk && !!synced,
  };
}

// ── device-only store (its own database; never the books, never the cloud) ──
export function memoryDecisionStore() {
  let held = null;
  return {
    kind: 'memory',
    save: async (d) => ((held = JSON.parse(JSON.stringify(d))), true),
    load: async () => (held ? JSON.parse(JSON.stringify(held)) : null),
    clear: async () => ((held = null), true),
  };
}

export function idbDecisionStore(idb = typeof indexedDB !== 'undefined' ? indexedDB : null) {
  if (!idb) return memoryDecisionStore();
  const open = () =>
    new Promise((resolve, reject) => {
      const req = idb.open(DECISIONS_DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  const run = async (mode, fn) => {
    const db = await open();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req && 'result' in req ? req.result : true);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  };
  return {
    kind: 'idb',
    save: (d) => run('readwrite', (s) => s.put(d, KEY)).then(() => true),
    load: () => run('readonly', (s) => s.get(KEY)).then((v) => v || null),
    clear: () => run('readwrite', (s) => s.delete(KEY)).then(() => true),
  };
}

// The last verified encrypted copy made in this session (counts only, in memory).
let lastVerified = null;
export const recordVerifiedExport = (counts) => {
  lastVerified = { counts: { ...counts }, at: new Date().toISOString() };
};
export const getVerifiedExport = () => lastVerified;
