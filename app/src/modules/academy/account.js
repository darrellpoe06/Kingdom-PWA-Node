// Academy accounts: the calls, with the client passed in so they are testable. The walls are in the database
// (DR-2456); nothing here grants anything. Every call is bounded and answers { ok, message } instead of throwing.
import { isAdminEmail } from '../../lib/admin-allowlist.js';
import { LAUNCHED } from './launch.js';
import { CONTACT_EMAIL } from './catalog.js';

export const REGISTRATION_OPEN = LAUNCHED;
export const MIN_PASSWORD = 8;
export const TIMEOUT_MS = 20000;

export const mayRegister = (session, open = REGISTRATION_OPEN) => open || isAdminEmail(session?.user?.email);

const bounded = (promise, ms) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    Promise.resolve(promise).then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });

export const NO_ANSWER = 'The server did not answer. Check your connection and try again.';
export async function call(promise, ms = TIMEOUT_MS) {
  try {
    const r = await bounded(promise, ms);
    if (r?.error) return { ok: false, message: r.error.message || 'That did not work. Please try again.' };
    return { ok: true, data: r?.data };
  } catch {
    return { ok: false, message: NO_ANSWER };
  }
}
export const no = (message) => ({ ok: false, message });
const clean = (v) => String(v || '').trim();
const badEmail = (e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

const VERIFY = {
  'sign-in-required': 'Please sign in again.',
  'register-first': 'Set up your student profile first.',
  wait: 'A link was just sent. Please wait two minutes before asking again.',
  'mail-off': 'Email is not set up yet, so the link cannot be sent.',
  'bad-link': 'That link is old or not complete. Send yourself a new one from My account.',
};
const NOT_NOW = 'That did not work just now. Please try again.';
async function verify(body, token, { fetchImpl = fetch, ms = TIMEOUT_MS } = {}) {
  try {
    const r = await fetchImpl('/api/academy-verify-email', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(ms),
    });
    const data = await r.json().catch(() => null);
    return r.ok && data?.ok ? { ok: true, already: Boolean(data.already) } : no(VERIFY[data?.error] || NOT_NOW);
  } catch {
    return no(NOT_NOW);
  }
}

/** Mail the signed-in student the link that proves their address. */
export async function sendVerification(client, { fetchImpl, ms } = {}) {
  const s = await call(client.auth.getSession(), ms);
  const token = s.ok ? s.data?.session?.access_token : null;
  if (!token) return no(VERIFY['sign-in-required']);
  const r = await verify({}, token, { fetchImpl, ms });
  if (!r.ok) return r;
  return { ok: true, message: r.already ? 'Your address is already confirmed.' : 'Check your email and open the link we just sent.' };
}

export async function confirmVerification(token, options) {
  const r = await verify({ token }, null, options);
  return r.ok ? { ok: true, message: 'Thank you. Your email address is confirmed.' } : r;
}

export async function register(client, { name, email, password, marketing }, { origin, ms, fetchImpl } = {}) {
  const full = clean(name);
  const mail = clean(email);
  if (!full) return no('Please enter your name.');
  if (badEmail(mail)) return no('Please enter a valid email address.');
  if (String(password || '').length < MIN_PASSWORD) return no(`Password must be at least ${MIN_PASSWORD} characters.`);
  const made = await call(
    client.auth.signUp({
      email: mail,
      password,
      options: { emailRedirectTo: `${origin}/academy/account`, data: { signup: 'academy', name: full, marketing: Boolean(marketing) } },
    }),
    ms
  );
  if (!made.ok) return made;
  if (!made.data?.session) return { ok: true, confirm: true, message: 'Check your email and open the link to confirm your address.' };
  const row = await call(client.rpc('academy_register', { p_full_name: full, p_marketing: Boolean(marketing) }), ms);
  if (!row.ok) return row;
  // The account exists either way; a mail that will not send is asked for again from My account.
  const sent = await sendVerification(client, { fetchImpl, ms }).catch(() => no(NOT_NOW));
  return { ok: true, message: sent.ok ? 'Your account is ready. Check your email and open the link to confirm your address.' : 'Your account is ready.' };
}

export async function signIn(client, { email, password }, { ms } = {}) {
  const mail = clean(email);
  if (badEmail(mail)) return no('Please enter a valid email address.');
  if (!password) return no('Please enter your password.');
  return call(client.auth.signInWithPassword({ email: mail, password }), ms);
}

/** The Academy mails its own reset link (academy-reset-password.js), so it does not lean on the shared sign-in mail. */
export async function requestReset(email, { fetchImpl = fetch, ms = TIMEOUT_MS } = {}) {
  const mail = clean(email);
  if (badEmail(mail)) return no('Please enter a valid email address.');
  try {
    const r = await fetchImpl('/api/academy-reset-password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: mail }),
      signal: AbortSignal.timeout(ms),
    });
    const data = await r.json().catch(() => null);
    if (r.ok && data?.ok) return { ok: true, message: 'If that address has an Academy account, a link is on its way. Check your spam folder too.' };
    return no(data?.error === 'mail-off' ? `Email is not set up yet. Write to ${CONTACT_EMAIL}.` : NOT_NOW);
  } catch {
    return no(NOT_NOW);
  }
}

/** Opened from the reset link: the link's one-time token signs them in, then the new password is saved. */
export async function resetWithToken(client, token, password, again, { ms } = {}) {
  if (String(password || '').length < MIN_PASSWORD) return no(`Password must be at least ${MIN_PASSWORD} characters.`);
  if (password !== again) return no('The two passwords do not match.');
  const opened = await call(client.auth.verifyOtp({ type: 'recovery', token_hash: token }), ms);
  if (!opened.ok) return no('That link is old or already used. Ask for a new one.');
  return setPassword(client, password, again, { ms });
}

export async function setPassword(client, password, again, { ms } = {}) {
  if (String(password || '').length < MIN_PASSWORD) return no(`Password must be at least ${MIN_PASSWORD} characters.`);
  if (password !== again) return no('The two passwords do not match.');
  const r = await call(client.auth.updateUser({ password }), ms);
  return r.ok ? { ok: true, message: 'Your password is changed.' } : r;
}

/** Someone who already has a sign-in (the same one the rest of PoeTech uses) takes up a student profile. */
export async function becomeStudent(client, { name, marketing }, { ms } = {}) {
  const full = clean(name);
  if (!full) return no('Please enter your name.');
  const r = await call(client.rpc('academy_register', { p_full_name: full, p_marketing: Boolean(marketing) }), ms);
  return r.ok ? { ok: true, message: 'Your student profile is ready.' } : r;
}

/** The signed-in person's own Academy row, or null. Makes it only for someone who signed up at the Academy. */
export async function loadProfile(client, user, { ms } = {}) {
  const read = () => call(client.from('academy_customers').select('full_name, phone, marketing_consent, verified_email').eq('user_id', user.id).maybeSingle(), ms);
  let r = await read();
  if (r.ok && !r.data && user.user_metadata?.signup === 'academy') {
    const meta = user.user_metadata;
    const made = await call(client.rpc('academy_register', { p_full_name: meta.name || '', p_marketing: Boolean(meta.marketing) }), ms);
    if (!made.ok) return made;
    r = await read();
  }
  return r.ok ? { ok: true, profile: r.data || null } : r;
}

export async function saveProfile(client, user, { full_name, phone, marketing_consent }, { ms } = {}) {
  if (!clean(full_name)) return no('Please enter your name.');
  const patch = {
    full_name: clean(full_name).slice(0, 120),
    phone: clean(phone).slice(0, 40),
    marketing_consent: Boolean(marketing_consent),
    updated_at: new Date().toISOString(),
  };
  const r = await call(client.from('academy_customers').update(patch).eq('user_id', user.id).select('user_id'), ms);
  if (!r.ok) return r;
  return r.data?.length ? { ok: true, message: 'Saved.' } : no('Nothing was saved. Sign in again and retry.');
}
