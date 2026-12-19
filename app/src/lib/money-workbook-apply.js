// =============================================================================
// money-workbook-apply — turn the approved part of a staged workbook into saved
// transactions (DR-1980)
// =============================================================================
// ADD-ONLY. It never edits or deletes an existing record. It imports ACTUAL bank
// rows only. Everything else in the package stays staged and is listed as held,
// with its reason: projected, deferred, rent, goals, pending (already inside the
// available balance), debts, balance snapshots, evidence.
//
// Pure: no I/O, no clock. The component passes `commit` / `remove` / `readBack`
// (the shell's own writers), so the same code runs in tests against fakes.
//
//   planImport    which rows are eligible, which are held and why, the balance effect
//   buildRows     the transaction records (stable id `wb-<stageId>`: a repeat adds nothing)
//   applyImport   one commit, verify, roll back on any failure, hand back an undo
// =============================================================================
import { deriveAccountBalances } from './financial-engineering.js';
import { balanceCheckpoint } from './imported-view.js';

export const IMPORT_SOURCE = 'workbook';
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const day = (v) => String(v || '').slice(0, 10);
export const rowId = (stageId) => `wb-${stageId}`;

// Workbook categories that are review markers, not categories.
const MARKER = /review|unclassified|needs|uncategor|confirm|cash app|\?/i;

/**
 * @param pkg        staged package (pkg.actual rows)
 * @param recon      reconcileWithExisting result (rows: {stageId, match, existingId})
 * @param decisions  saved answers {accountMap, answers}
 * @param data       the saved records {accounts, transactions}
 * @param today      'YYYY-MM-DD'
 */
export function planImport(pkg, recon, decisions, data, { today, limit = null }) {
  const accounts = (data && data.accounts) || [];
  const txns = (data && data.transactions) || [];
  const have = new Set(txns.map((t) => t && t.id));
  const matchBy = new Map(((recon && recon.rows) || []).map((r) => [r.stageId, r]));
  const acctMap = (decisions && decisions.accountMap) || {};
  const answers = (decisions && decisions.answers) || {};
  // Latest verified balance checkpoint day per account.
  const cpDay = {};
  for (const t of txns) {
    const cp = t && t.accountId ? balanceCheckpoint(t) : null;
    if (cp && (!cpDay[t.accountId] || cp.day > cpDay[t.accountId])) cpDay[t.accountId] = cp.day;
  }
  // The answer to a probable-duplicate item is keyed by the review item id; find it by refId.
  const dupAnswer = new Map();
  for (const i of (recon && recon.review) || []) {
    if (i.kind === 'probable-duplicate' && answers[i.id] && answers[i.id].choice) dupAnswer.set(i.refId, answers[i.id].choice);
  }

  const add = [];
  const skippedDuplicates = [];
  const held = [];
  for (const r of pkg.actual) {
    const hold = (reason) => held.push({ stageId: r.stageId, account: r.account, date: r.date, amount: r.amount, description: r.description, reason });
    const id = rowId(r.stageId);
    if (have.has(id)) {
      skippedDuplicates.push({ stageId: r.stageId, why: 'already imported from this workbook', existingId: id });
      continue;
    }
    const m = matchBy.get(r.stageId);
    if (!m) {
      hold('not compared with your saved records');
      continue;
    }
    if (m.match === 'unreadable') {
      hold('its date or amount could not be read');
      continue;
    }
    if (m.match === 'unmapped-account') {
      hold('its account has not been confirmed');
      continue;
    }
    if (m.match === 'duplicate') {
      skippedDuplicates.push({ stageId: r.stageId, why: 'already in your books', existingId: m.existingId });
      continue;
    }
    if (m.match === 'probable-duplicate') {
      const a = dupAnswer.get(r.stageId);
      if (a === 'same') {
        skippedDuplicates.push({ stageId: r.stageId, why: 'you said it is the same record', existingId: m.existingId });
        continue;
      }
      if (a !== 'different') {
        hold('possible duplicate: not answered yet');
        continue;
      }
    }
    const accountId = acctMap[r.account];
    if (!accountId || !accounts.some((a) => a.id === accountId)) {
      hold('its account has not been confirmed');
      continue;
    }
    if (!cpDay[accountId]) {
      hold('that account has no verified balance yet: upload one current balance screenshot for it first, so these rows cannot be counted twice');
      continue;
    }
    add.push({ stage: r, accountId, afterCheckpoint: day(r.date) > cpDay[accountId] });
  }

  // A small test batch: the newest rows only; the rest wait, each with its reason.
  if (limit != null && add.length > limit) {
    add.sort((x, y) => String(y.stage.date).localeCompare(String(x.stage.date)));
    for (const x of add.splice(limit)) held.push({ stageId: x.stage.stageId, account: x.stage.account, date: x.stage.date, amount: x.stage.amount, description: x.stage.description, reason: 'not in this small test batch' });
  }
  // Balance effect per account, by running the app's own balance engine before and after.
  const rows = buildRows(add, { today, batch: 'preview' });
  const before = deriveAccountBalances({ accounts, transactions: txns }, new Date(`${today}T12:00:00`));
  const after = deriveAccountBalances({ accounts, transactions: txns.concat(rows) }, new Date(`${today}T12:00:00`));
  const effect = accounts
    .filter((a) => rows.some((x) => x.accountId === a.id))
    .map((a) => ({
      accountId: a.id,
      name: a.name || a.displayName || a.id,
      rows: rows.filter((x) => x.accountId === a.id).length,
      before: before[a.id],
      after: after[a.id],
      change: round2(after[a.id] - before[a.id]),
    }));

  const staged = {
    projected: (pkg.projected || []).length,
    deferred: (pkg.deferred || []).length,
    rent: (pkg.rent || []).length,
    goals: (pkg.goals || []).length,
    pending: (pkg.pending || []).length,
    debts: (pkg.debts || []).length,
    balanceSnapshots: (pkg.accounts || []).length,
  };
  const unresolved = ((pkg.review || []).filter((i) => i.severity === 'blocking') || []).filter((i) => !(answers[i.id] && answers[i.id].choice));
  const held2 = held.length;
  return {
    additions: add.length,
    updates: 0,
    skippedDuplicates,
    held,
    heldCount: held2,
    effect,
    stagedNotImported: staged,
    unresolvedItems: unresolved.length,
    add,
    ready: add.length > 0,
  };
}

/** The transaction records for the planned rows. Every field the workbook gave is kept. */
export function buildRows(add, { today, batch, fileName = null }) {
  const stamp = `${today}T00:00:00.000Z`;
  return add.map(({ stage: r, accountId }) => {
    const marker = !r.category || MARKER.test(String(r.category));
    const flagged = !!(r.flags && r.flags.length);
    const row = {
      id: rowId(r.stageId),
      accountId,
      date: r.date,
      amount: round2(r.amount),
      description: r.description,
      category: marker ? 'other' : r.category,
      workbookCategory: r.category || null,
      status: 'actual',
      source: IMPORT_SOURCE,
      sourceRef: { file: fileName, sheet: r.sourceRef && r.sourceRef.sheet, row: r.sourceRef && r.sourceRef.row },
      workbookId: r.stageId,
      fundingEntity: r.fundingEntity || null,
      economicEntity: r.economicEntity || null,
      importBatch: batch,
      importedAt: stamp,
    };
    if (marker || flagged) row.needsReview = true;
    return row;
  });
}

/**
 * Apply an approved plan. `commit(rows)` -> {total, saved, failed}; `remove(ids)` deletes rows;
 * `readBack(ids)` -> ids actually present after a reload of the saved copy.
 * Any failure removes every row this call added: no partial changes.
 */
export async function applyImport(plan, { commit, remove, readBack = null, today, batch, fileName = null }) {
  const rows = buildRows(plan.add, { today, batch, fileName });
  if (!rows.length) return { ok: true, added: 0, ids: [], batch, note: 'Nothing new to add.' };
  const ids = rows.map((r) => r.id);
  const rollback = async (why) => {
    try {
      await remove(ids);
    } catch {
      return { ok: false, added: 0, ids: [], batch, error: `${why} The undo also failed: remove the rows with batch "${batch}" from Money > Transactions.` };
    }
    return { ok: false, added: 0, ids: [], batch, error: `${why} Every row this import added was removed. Nothing changed.` };
  };
  let out;
  try {
    out = await commit(rows);
  } catch (e) {
    return rollback(`The save failed (${(e && e.message) || 'unknown error'}).`);
  }
  if (!out || out.failed > 0 || (out.saved != null && out.total != null && out.saved < out.total))
    return rollback(`${(out && out.failed) || 'Some'} row(s) could not be saved.`);
  if (readBack) {
    let present;
    try {
      present = new Set(await readBack(ids));
    } catch (e) {
      return rollback(`The saved copy could not be read back (${(e && e.message) || 'unknown error'}).`);
    }
    const missing = ids.filter((id) => !present.has(id));
    if (missing.length) return rollback(`${missing.length} row(s) were not in the saved copy after the save.`);
  }
  return { ok: true, added: rows.length, ids, batch, offline: !!(out && out.offline) };
}

/** Undo one import: remove exactly the rows it added. */
export async function undoImport(ids, { remove }) {
  try {
    await remove(ids);
    return { ok: true, removed: ids.length };
  } catch (e) {
    return { ok: false, error: (e && e.message) || 'unknown error' };
  }
}
