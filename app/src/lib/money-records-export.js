// =============================================================================
// money-records-export — an encrypted copy of the money records THIS DEVICE holds
// =============================================================================
// DR-1883. Darrell, 2026-12-15: a "Download my financial records" button in
// Money > Settings, password-encrypted, with a validated restore, and an honest
// statement of what it includes and excludes.
//
// WHAT THIS IS: a copy of the money collections inside `data`, the object the app
// keeps on this device. WHAT IT IS NOT: a database backup. Rows that live only in
// the NAS database, on another device, or in a collection this device has not
// loaded are not in it, and the file says so in its own manifest. The only
// complete database backup is scripts/money-backup.sh on the NAS.
//
// Pure and dependency-free: Web Crypto only (PBKDF2-SHA-256 -> AES-256-GCM),
// injectable so tests run in Node. Nothing here writes anywhere: the component
// downloads the file and, on a confirmed restore, calls the shell's setData with
// the pure result of applyRestore.
//
// PRIVACY: the envelope holds ciphertext plus the KDF parameters, nothing else.
// The manifest (counts, dates) is INSIDE the ciphertext, so a lost file shows
// nothing. The password is never stored, logged or sent; there is no recovery.
// =============================================================================

export const RECORDS_FORMAT = 'poe-fos-money-records';
export const RECORDS_VERSION = 1;
export const PBKDF2_ITERATIONS = 600000;
export const MIN_PASSWORD_LENGTH = 10;

// The money collections inside `data`. Named, not guessed: a key outside this
// list and outside MONEY_KEY_PATTERN is not exported, and the manifest lists
// every key of `data` it left out so nothing is silently dropped.
export const MONEY_KEYS = [
  'accounts',
  'transactions',
  'debts',
  'recurringObligations',
  'moneyPlan',
  'inflows',
  'outflows',
  'taxCalendar',
  'entities',
  'contractors1099',
  'capexItems',
];
const MONEY_KEY_PATTERN =
  /^(books|bank|statement|intake|checkpoint|reimburs|outstanding|heldFor|tithe|budget|bill|paycheck|salary|rent|insurance|loan|mortgage|cashflow|forecast)/i;

// What the file includes and excludes, in the words the screen and the manifest
// share. One source so the promise on the button and the promise in the file
// cannot drift.
export const INCLUDES = [
  'Accounts, transactions (with their notes, categories and flags), debts as entered, recurring obligations, the money plan settings, income and outflow plans, the tax calendar, entities, contractors and capital items: the money collections this device holds.',
];
export const EXCLUDES = [
  'Anything that lives only in the NAS database, on another device, or in a collection this device has not loaded. This is a device copy, not a complete database backup.',
  'Photos, documents, church, study and every other non-money part of the app.',
  'The staged workbook copy (it has its own store and download).',
  'Your password. It is never stored, and a lost password cannot be recovered.',
];

export const isMoneyKey = (k) => MONEY_KEYS.includes(k) || MONEY_KEY_PATTERN.test(k);

const sizeOf = (v) => {
  if (Array.isArray(v)) return v.length;
  if (v && typeof v === 'object') return Object.keys(v).length;
  return v == null ? 0 : 1;
};

// ── encoding helpers (no Buffer: this runs in the browser) ──────────────────
const toB64 = (bytes) => {
  let s = '';
  const u = new Uint8Array(bytes);
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (b64) => {
  const s = atob(b64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i += 1) u[i] = s.charCodeAt(i);
  return u;
};
const enc = new TextEncoder();
const dec = new TextDecoder();

async function sha256Hex(cryptoImpl, text) {
  const d = await cryptoImpl.subtle.digest('SHA-256', enc.encode(text));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function deriveKey(cryptoImpl, password, salt, iterations) {
  const base = await cryptoImpl.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return cryptoImpl.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ]);
}

// ── the payload: manifest + records ─────────────────────────────────────────
export function buildRecordsPayload(data, { now = new Date(), appRelease = null } = {}) {
  const src = data && typeof data === 'object' ? data : {};
  const records = {};
  const left = [];
  for (const k of Object.keys(src)) {
    if (isMoneyKey(k)) records[k] = src[k];
    else left.push(k);
  }
  const counts = Object.fromEntries(Object.keys(records).map((k) => [k, sizeOf(records[k])]));
  return {
    manifest: {
      format: RECORDS_FORMAT,
      version: RECORDS_VERSION,
      scope: 'device-only',
      notADatabaseBackup: true,
      exportedAt: now.toISOString(),
      appRelease,
      counts,
      keysIncluded: Object.keys(records),
      keysLeftOut: left,
      includes: INCLUDES,
      excludes: EXCLUDES,
    },
    records,
  };
}

// Counts the file claims vs the records it carries: an export that does not
// reopen to its own manifest is rejected, never offered.
export function validatePayload(payload) {
  const problems = [];
  const m = payload && payload.manifest;
  if (!m || m.format !== RECORDS_FORMAT) problems.push('This is not a Poe FOS money records file.');
  else if (m.version !== RECORDS_VERSION) problems.push(`This file is version ${m.version}; this app reads version ${RECORDS_VERSION}.`);
  const rec = payload && payload.records;
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) problems.push('The file has no records section.');
  if (!problems.length) {
    for (const k of Object.keys(m.counts || {})) {
      if (!(k in rec)) problems.push(`The manifest lists "${k}" but the file does not carry it.`);
      else if (sizeOf(rec[k]) !== m.counts[k]) problems.push(`"${k}" has ${sizeOf(rec[k])} entries but the manifest says ${m.counts[k]}.`);
    }
    for (const k of Object.keys(rec)) if (!isMoneyKey(k)) problems.push(`The file carries "${k}", which is not a money collection; it will not be restored.`);
    for (const k of ['accounts', 'transactions', 'debts', 'recurringObligations', 'taxCalendar', 'entities']) {
      if (k in rec && !Array.isArray(rec[k])) problems.push(`"${k}" should be a list.`);
    }
  }
  return { ok: problems.length === 0, problems };
}

// ── encrypt / decrypt ───────────────────────────────────────────────────────
export function checkPassword(password) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

export async function encryptRecords(payload, password, { cryptoImpl = globalThis.crypto, iterations = PBKDF2_ITERATIONS } = {}) {
  const bad = checkPassword(password);
  if (bad) throw new Error(bad);
  const check = validatePayload(payload);
  if (!check.ok) throw new Error(check.problems[0]);
  const body = JSON.stringify(payload);
  const salt = cryptoImpl.getRandomValues(new Uint8Array(16));
  const iv = cryptoImpl.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(cryptoImpl, password, salt, iterations);
  const ct = await cryptoImpl.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(body));
  return JSON.stringify({
    format: RECORDS_FORMAT,
    version: RECORDS_VERSION,
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations, salt: toB64(salt) },
    cipher: { name: 'AES-GCM', iv: toB64(iv) },
    sha256: await sha256Hex(cryptoImpl, body),
    ciphertext: toB64(ct),
  });
}

export async function decryptRecords(fileText, password, { cryptoImpl = globalThis.crypto } = {}) {
  let env;
  try {
    env = JSON.parse(fileText);
  } catch (_) {
    return { ok: false, problems: ['This file is not readable. It may be damaged or not a records file.'] };
  }
  if (!env || env.format !== RECORDS_FORMAT) return { ok: false, problems: ['This is not a Poe FOS money records file.'] };
  if (env.version !== RECORDS_VERSION) return { ok: false, problems: [`This file is version ${env.version}; this app reads version ${RECORDS_VERSION}.`] };
  let plain;
  try {
    const key = await deriveKey(cryptoImpl, password, fromB64(env.kdf.salt), env.kdf.iterations);
    plain = await cryptoImpl.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(env.cipher.iv) }, key, fromB64(env.ciphertext));
  } catch (_) {
    // AES-GCM authenticates: a wrong password and a changed file look the same.
    return { ok: false, problems: ['Wrong password, or the file was changed after it was saved. Nothing was read.'] };
  }
  const body = dec.decode(plain);
  if ((await sha256Hex(cryptoImpl, body)) !== env.sha256) {
    return { ok: false, problems: ['The file does not match its checksum. Nothing was read.'] };
  }
  let payload;
  try {
    payload = JSON.parse(body);
  } catch (_) {
    return { ok: false, problems: ['The decrypted file is not valid.'] };
  }
  const check = validatePayload(payload);
  return check.ok ? { ok: true, payload, problems: [] } : { ok: false, payload, problems: check.problems };
}

// Make the file and prove it opens: the export is only offered after it was
// decrypted again with the same password and its counts matched.
export async function createVerifiedExport(data, password, opts = {}) {
  const payload = buildRecordsPayload(data, opts);
  const text = await encryptRecords(payload, password, opts);
  const back = await decryptRecords(text, password, opts);
  if (!back.ok) throw new Error(`The file did not reopen cleanly: ${back.problems[0]}`);
  const same = Object.keys(payload.manifest.counts).every((k) => sizeOf(back.payload.records[k]) === payload.manifest.counts[k]);
  if (!same) throw new Error('The file reopened with different counts than it was made with.');
  return { text, manifest: payload.manifest, verified: true, bytes: text.length };
}

// ── restore: compare, then (only when confirmed) a pure replacement ─────────
export function describeRestore(payload, currentData) {
  const cur = currentData && typeof currentData === 'object' ? currentData : {};
  const rows = Object.keys(payload.records).map((k) => ({
    key: k,
    inFile: sizeOf(payload.records[k]),
    onDevice: sizeOf(cur[k]),
  }));
  return {
    exportedAt: payload.manifest.exportedAt,
    rows,
    willReplace: rows.filter((r) => r.inFile !== r.onDevice || JSON.stringify(payload.records[r.key]) !== JSON.stringify(cur[r.key])).map((r) => r.key),
    willRemoveRows: rows.filter((r) => r.inFile < r.onDevice).map((r) => ({ key: r.key, fewerBy: r.onDevice - r.inFile })),
  };
}

// Pure: returns the next `data`. Only money keys named in the file are replaced;
// every other part of `data` is untouched. The caller keeps the previous data for
// undo.
export function applyRestore(currentData, payload) {
  const next = { ...(currentData || {}) };
  for (const k of Object.keys(payload.records)) if (isMoneyKey(k)) next[k] = payload.records[k];
  return next;
}
