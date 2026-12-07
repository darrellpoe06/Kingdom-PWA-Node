// =============================================================================
// sign-out-record — this device remembers WHY it was signed out (DR-1779)
// =============================================================================
// Darrell, 2026-12-01, signed out on his phone with his reading places still
// there: "Why am I not signed in?" Nothing could answer. The server records
// sign-in attempts (0315) but not sign-outs, and the app cleared the session
// without keeping a word about why.
//
// So the device keeps a short record: when, and which of these it was.
//   you-signed-out      — someone pressed Sign out on this device
//   renewal-refused     — the sign-in server answered and would not renew the
//                         session (it was ended elsewhere, expired, or revoked)
//   server-unreachable  — the renewal never got an answer (offline, NAS down)
// The record holds the cause, the HTTP status and the server's error code.
// Never a token, never a message body, never an email. It lives only in this
// device's localStorage, like the reading places.
// =============================================================================

export const SIGN_OUT_RECORD_KEY = 'poe-sign-out-record';
export const SIGN_OUT_RECORD_MAX = 10;
// Every onAuthChange subscriber resolves the same SIGNED_OUT event. One event
// is one row: the same cause inside this window is not written twice.
export const SIGN_OUT_SAME_EVENT_MS = 10000;

export const SIGN_OUT_CAUSES = Object.freeze({
  mine: 'you-signed-out',
  refused: 'renewal-refused',
  unreachable: 'server-unreachable',
});

const CODE_SHAPE = /^[a-z0-9_]{1,64}$/;

/**
 * Name the cause of a sign-out from what the recovery refresh saw.
 * @param {{ deliberate?: boolean, error?: object|null, threw?: boolean }} seen
 */
export function causeOf({ deliberate = false, error = null, threw = false } = {}) {
  if (deliberate) return SIGN_OUT_CAUSES.mine;
  if (threw) return SIGN_OUT_CAUSES.unreachable;
  // No error and still no session: nothing was left to renew. The server-side
  // session was gone, which is a refusal in all but name.
  if (!error) return SIGN_OUT_CAUSES.refused;
  const status = Number(error.status) || 0;
  if (error.name === 'AuthRetryableFetchError' || status === 0 || status >= 500) return SIGN_OUT_CAUSES.unreachable;
  return SIGN_OUT_CAUSES.refused;
}

function storeOf(store) {
  if (store) return store;
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (_) {
    return null;
  }
}

/** The record, newest first. Never throws; a blocked or malformed store reads as empty. */
export function readSignOutRecord(store) {
  const s = storeOf(store);
  if (!s) return [];
  try {
    const rows = JSON.parse(s.getItem(SIGN_OUT_RECORD_KEY) || '[]');
    return Array.isArray(rows) ? rows.filter((r) => r && typeof r.at === 'number' && typeof r.cause === 'string') : [];
  } catch (_) {
    return [];
  }
}

/**
 * Write one sign-out. Keeps only the cause, the status and a code-shaped error
 * code. Returns the row written, or null when it was the same event again.
 */
export function recordSignOut({ cause, status = 0, code = '' } = {}, { store, now = Date.now() } = {}) {
  if (!Object.values(SIGN_OUT_CAUSES).includes(cause)) return null;
  const s = storeOf(store);
  const rows = readSignOutRecord(s);
  const last = rows[0];
  if (last && last.cause === cause && now - last.at < SIGN_OUT_SAME_EVENT_MS) return null;
  const row = { at: now, cause };
  const st = Number(status) || 0;
  if (st) row.status = st;
  if (typeof code === 'string' && CODE_SHAPE.test(code)) row.code = code;
  if (!s) return row;
  try {
    s.setItem(SIGN_OUT_RECORD_KEY, JSON.stringify([row, ...rows].slice(0, SIGN_OUT_RECORD_MAX)));
  } catch (_) {
    /* storage full or blocked: the sign-out still happens, only unrecorded */
  }
  return row;
}

/** The most recent sign-out, or null. */
export function lastSignOut(store) {
  return readSignOutRecord(store)[0] || null;
}

/** One plain sentence for a row, for the sign-in screen. */
export function describeSignOut(row, { locale } = {}) {
  if (!row) return '';
  let when;
  try {
    when = new Date(row.at).toLocaleString(locale, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (_) {
    when = new Date(row.at).toISOString();
  }
  const why =
    row.cause === SIGN_OUT_CAUSES.mine
      ? 'Sign out was pressed on this device.'
      : row.cause === SIGN_OUT_CAUSES.refused
        ? 'The sign-in server would not renew this device’s sign-in' + (row.code ? ` (${row.code.replace(/_/g, ' ')})` : '') + '.'
        : 'The sign-in server could not be reached to renew it.';
  return `Signed out ${when}. ${why}`;
}
