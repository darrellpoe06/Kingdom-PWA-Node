// =============================================================================
// one-account — an email and a cell phone open the same account (DR-2377)
// =============================================================================
// Darrell 2026-12-25: "Find a way to make these things work together." The server half
// is /api/my-account and migration 0393. This half only asks and answers in plain words.
// =============================================================================
import { alsoOnThisPhone } from './this-phone.js';
export const MY_ACCOUNT = '/api/my-account';
const LIMIT_MS = 15000;

const WORDS = {
  'no-match': 'That number and PIN do not match an account.',
  wait: 'Too many tries just now. Wait 15 minutes, or sign in with your email or Google.',
  'bad-input': 'Please check what you typed and try again.',
  'phone-taken': 'That number already opens another account. If it is yours, type the PIN you use with it and the two become one.',
  'email-taken': 'That email already opens another account. If it is yours, type the password you use with it and the two become one.',
  'short-password': 'Choose a password of at least 8 characters.',
  'two-vaults': 'Both accounts have a sealed password vault, and one cannot open the other. Nothing was changed.',
  'sign-in-required': 'Sign in first, then add it.',
};
export const accountWords = (reason) => WORDS[reason] || 'We could not reach your account just now. Nothing was changed. Please try again.';

async function ask(body, { token = '', fetchImpl = globalThis.fetch } = {}) {
  try {
    const res = await fetchImpl(MY_ACCOUNT, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
      ...(typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(LIMIT_MS) } : {}),
    });
    const said = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, ...said } : { ok: false, reason: said.error || 'unreachable' };
  } catch {
    return { ok: false, reason: 'unreachable' };
  }
}
const tokens = (r) => (r.ok && r.access_token && r.refresh_token ? { access_token: r.access_token, refresh_token: r.refresh_token } : null);
const tokenOf = async (client) => {
  const { data } = await client.auth.getSession();
  return (data && data.session && data.session.access_token) || '';
};

/** The phone and PIN of an account that also has an email. { data, error }, as supabase-js answers. */
export async function phoneSignIn(client, phone, pin, opts) {
  const r = await ask({ do: 'phone-sign-in', phone, pin }, opts);
  const t = tokens(r);
  if (!t) return { data: { session: null }, error: { message: accountWords(r.reason), reason: r.reason || 'unreachable' } };
  return client.auth.setSession(t);
}

/** A phone with the password, or an email with the PIN, of an account that holds both. */
export async function eitherWaySignIn(client, who, secret, opts) {
  const r = await ask({ do: 'sign-in', who, secret }, opts);
  const t = tokens(r);
  if (!t) return { data: { session: null }, error: { message: accountWords(r.reason), reason: r.reason || 'unreachable' } };
  return client.auth.setSession(t);
}

const HERE = 'poetech.account-here';
/** Once a day per device: this account is open on this Wi-Fi, so its owner is trusted here. Never throws. */
export async function noteHere(client, { storage = globalThis.localStorage, now = Date.now(), ...opts } = {}) {
  try {
    if (now - Number(storage.getItem(HERE) || 0) < 86400000) return false;
    const token = await tokenOf(client);
    if (!token || !(await ask({ do: 'here' }, { ...opts, token })).ok) return false;
    storage.setItem(HERE, String(now));
    alsoOnThisPhone(client); // and on this phone, so two accounts of one person can be noticed (0425)
    return true;
  } catch {
    return false;
  }
}

export async function addPhone(client, phone, pin, opts = {}) {
  const r = await ask({ do: 'add-phone', phone, pin }, { ...opts, token: await tokenOf(client) });
  return r.ok ? r : { ...r, message: accountWords(r.reason) };
}
export async function addEmail(client, email, password, opts = {}) {
  const r = await ask({ do: 'add-email', email, password }, { ...opts, token: await tokenOf(client) });
  return r.ok ? r : { ...r, message: accountWords(r.reason) };
}

/** "I have been here before": the account this number and PIN, or email and password, already opens becomes one with mine (DR-2669). */
export async function beenHere(client, who, secret, opts = {}) {
  const r = await ask({ do: 'been-here', who, secret }, { ...opts, token: await tokenOf(client) });
  if (r.ok) return r;
  const words = r.reason === 'no-match' ? (String(who).includes('@') ? 'That email and password do not match an account.' : WORDS['no-match']) : accountWords(r.reason);
  return { ...r, message: words };
}

/** What the signed-in account holds: { email, phones, joinedInto }, or null when it could not be read. */
export async function myWaysIn(client) {
  try {
    const { data, error } = await client.rpc('my_ways_in');
    if (error || !data) return null;
    return { email: data.email || '', emails: Array.isArray(data.emails) ? data.emails : [], phones: Array.isArray(data.phones) ? data.phones : [], joinedInto: data.joined_into || null };
  } catch {
    return null;
  }
}

/**
 * A device still signed in to an account that was joined into another moves to the one
 * that was kept, without a sign-in screen. Anything unsure leaves the device as it is.
 */
export async function comeHome(client, ways, opts = {}) {
  if (!ways || !ways.joinedInto) return false;
  const t = tokens(await ask({ do: 'come-home' }, { ...opts, token: await tokenOf(client) }));
  if (!t) return false;
  const { error } = await client.auth.setSession(t);
  return !error;
}

let settled = null;
/** Once per page load: a device on an account that was joined into another moves home. Never throws, never signs anyone out. */
export function settleAccountOnce(client) {
  // Opening the app never waits on this for long: past 4 seconds it goes on, and the move finishes behind it.
  if (!settled) {
    settled = Promise.race([
      myWaysIn(client)
        .then((w) => comeHome(client, w))
        .finally(() => {
          noteHere(client);
        })
        .catch(() => false),
      new Promise((go) => {
        setTimeout(() => go(false), 4000);
      }),
    ]);
  }
  return settled;
}
/** Test seam. */
export function resetSettledAccount() {
  settled = null;
}
