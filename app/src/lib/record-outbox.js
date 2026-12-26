// =============================================================================
// record-outbox: a lesson finished where the app cannot reach the house is held
// on the device and sent later (DR-2399)
// =============================================================================
// Kids Zone wrote each finish once. When that one send failed the finish was
// gone, and the screen had said "Saved". Now a send that did not get through is
// held here under the reader's own account id, in order, and is sent again when
// the network returns, the app is opened, or the next save lands. Only the
// account that did the reading ever sends it (DR-1577).
export const HELD_KEY = 'poe.records.held.v1';
export const HELD_MAX = 300;

const shelf = () => {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
};
const readAll = () => {
  try {
    const all = JSON.parse(shelf()?.getItem(HELD_KEY) || '{}');
    return all && typeof all === 'object' && !Array.isArray(all) ? all : {};
  } catch {
    return {};
  }
};
const writeAll = (all) => {
  try {
    const s = shelf();
    if (!s) return false;
    s.setItem(HELD_KEY, JSON.stringify(all));
    return true;
  } catch {
    return false; // storage full or shut: say so, never claim it was kept
  }
};

/** The rows this account is still waiting to send, oldest first. */
export function heldRows(uid) {
  const rows = uid ? readAll()[uid] : null;
  return Array.isArray(rows) ? rows : [];
}

function setHeld(uid, rows) {
  const all = readAll();
  if (rows.length) all[uid] = rows.slice(-HELD_MAX);
  else delete all[uid];
  return writeAll(all);
}

/** Keep one unsent row. True only when the device really kept it. */
export function holdRow(uid, row) {
  if (!uid || !row || !row.lesson_id) return false;
  return setHeld(uid, [...heldRows(uid), row]);
}

/** Take the oldest row off, after it was sent or refused for good. */
export function dropOldest(uid) {
  setHeld(uid, heldRows(uid).slice(1));
}

/** A newer save of the same lesson landed: an older held row may not undo what it said. */
export function newerLanded(uid, row) {
  const rows = heldRows(uid);
  if (!row || !rows.some((h) => h.lesson_id === row.lesson_id)) return;
  setHeld(
    uid,
    rows.map((h) => {
      if (h.lesson_id !== row.lesson_id) return h;
      const left = { ...h };
      if ('completed_at' in row) delete left.completed_at;
      return left;
    })
  );
}

/** The wall answered and said no: sending the same row again can never work. */
export function refusedForGood(error) {
  const code = String((error && error.code) || '');
  // 42501 is what a lapsed sign-in looks like too, so that row is kept, not dropped.
  return code !== '42501' && (/^(22|23|42)/.test(code) || code === 'PGRST204');
}
