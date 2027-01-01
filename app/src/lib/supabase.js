// =============================================================================
// Supabase client — Layer 2 v0 backend
// =============================================================================
// One shared client for the whole React app. Reads VITE_SUPABASE_URL and
// VITE_SUPABASE_ANON_KEY from app/.env.local (Vite exposes VITE_-prefixed
// env vars to the browser bundle automatically).
//
// The "anon key" / "publishable key" is safe to ship in browser JS — Row
// Level Security policies on every table are what actually gate data
// access. See infra/supabase/schema-v1.sql.
//
// Auth flow this client supports:
//   - Royalty Link sign-in via auth.signInWithOtp({ email })  (Supabase's
//     internal API name is signInWithOtp; we surface it as "Royalty Link"
//     because the user is a king under Christ's lordship — Rev 1:6, 5:10.
//     The word "magic" carries pharmakeia/sorcery weight that conflicts
//     with the system's biblical worldview, so it does not appear in this
//     codebase except where Supabase itself uses it internally.)
//   - Persistent session in localStorage so a returning user is already
//     signed in on next visit (essential for the family-PWA flow where
//     phones stay signed in across days/weeks)
//   - URL-fragment session detection so the Royalty Link callback URL
//     ("…/poetech-app/#access_token=…") boots the user straight in
// =============================================================================

import { googleAddress, googleDirectHere } from './google-direct.js';
import { createClient } from '@supabase/supabase-js';
import { ownChannels } from './own-channel.js';
import { createFailoverFetch } from './sb-failover.js';
import { resolveAuthSession, isPossibleLogout } from './auth-session-guard.js';
import { recordSignOut, SIGN_OUT_CAUSES } from './sign-out-record.js';
import { deafWhenLeft, enterAllDoors, hereDoor, keepsPerDoor, leaveDoor, leftHere } from './door-session.js';
import { resolveSupabaseConfig, currentHostname, purgePreviewForeignState } from './preview-isolation.js';
import { normalizePhone, formatPhoneDisplay } from './phone-number.js';
import { signupApp } from './app-doors.js';

export { formatPhoneDisplay };
import { eitherWaySignIn, phoneSignIn } from './one-account.js';
import { forgetAllKept, keptFor, sessionSoon } from './kept.js';

// PREVIEW ISOLATION (2026-10-28, lib/preview-isolation.js): on a preview host
// (*.vercel.app, a Pages branch alias) the client is built against a stub that
// reaches nothing, so no sign-in, pull, push or RPC can touch the family's
// real data from a preview — whatever the URL says and whoever signed in.
// THE FAMILY SAMPLE (DR-1638): a `?demo=` URL on the public site gets the same
// stub, so the sample a signed-out visitor opens can reach nothing.
const SUPABASE_CONFIG = resolveSupabaseConfig({ hostname: currentHostname(), url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_ANON_KEY, search: (() => { try { return typeof window !== 'undefined' ? window.location.search : ''; } catch (_) { return ''; } })() });
export const SUPABASE_ISOLATED = SUPABASE_CONFIG.isolated;
export const SUPABASE_URL = SUPABASE_CONFIG.url;
export const SUPABASE_ANON_KEY = SUPABASE_CONFIG.key;
if (SUPABASE_ISOLATED) console.info('[supabase] ' + SUPABASE_CONFIG.reason);
// Only a PREVIEW purges: the family sample on the real site leaves a family
// member's stored sign-in alone (DR-1638).
if (SUPABASE_ISOLATED && SUPABASE_CONFIG.preview) {
  // Before the client is built: drop every token this preview origin may still
  // hold from before the rule (a production session, the NAS bridge bearer, the
  // saved profile), so readPersistedSession below and every by-shape reader
  // find nothing — "still signed in" on a preview is impossible by construction.
  try { const gone = purgePreviewForeignState(typeof window !== 'undefined' ? window.localStorage : null); if (gone.length) console.info('[supabase] preview isolation removed ' + gone.join(', ')); } catch (_) { /* storage blocked */ }
}

if (!SUPABASE_ISOLATED && (!SUPABASE_URL || !SUPABASE_ANON_KEY)) {
  // Fail loud during dev so a missing .env.local is caught immediately,
  // not silently as "Royalty Link clicks don't work."
  console.error(
    '[supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
    'Check app/.env.local — see infra/supabase/README.md for the layout.'
  );
}

// A second road (DR-1653): unset fallback -> the platform fetch, unchanged.
const SB_FALLBACK_URL = (import.meta.env && import.meta.env.VITE_SUPABASE_FALLBACK_URL) || '';
const failoverFetch = createFailoverFetch({ primary: SUPABASE_URL, fallback: SB_FALLBACK_URL });

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  ...(SB_FALLBACK_URL && failoverFetch ? { global: { fetch: failoverFetch } } : {}),
  auth: {
    // Persist the session so signed-in users stay signed in across reloads
    // and across PWA app launches. Family + church users sign in once.
    persistSession: true,
    // Guarded like every other window read in this file (there are four more
    // below). Reaching for window.localStorage at MODULE EVALUATION means this
    // module cannot be imported anywhere window is absent — a node-environment
    // test, an SSR render, or, the way it actually bit: a lazily-imported
    // component whose import promise resolved AFTER vitest tore the jsdom
    // environment down, which failed the whole CI job with 13,754 tests green
    // and nothing red. Undefined here is not a downgrade: supabase-js falls
    // back to its own in-memory store, which is the right thing in every
    // context that has no browser to persist to.
    storage: (typeof window !== 'undefined' && window.localStorage) ? keepsPerDoor(window.localStorage) : undefined, // each app can be left on its own (DR-2642)

    // Refresh the access token automatically in the background so a phone
    // left signed-in for a week still has a valid token when picked up.
    autoRefreshToken: true,

    // The Royalty Link redirect comes back with the session in the URL hash;
    // supabase-js parses it and stores the session for us.
    detectSessionInUrl: true,

    // Use the implicit flow so the Royalty Link works cross-device.
    //
    // PKCE binds the code_verifier to the *originating* browser's
    // localStorage — meaning a link requested in a desktop incognito
    // window cannot complete sign-in when clicked on a phone, because
    // the phone has no matching verifier. The implicit flow returns the
    // session in the URL fragment, so any browser that opens the link
    // is signed in directly. This is the right tradeoff for a family +
    // church PWA where "email it to me, I'll click it on my phone" is
    // the dominant path. Google OAuth still works fine on implicit too
    // (the token returns as a fragment on the device where the user
    // clicked the Google button).
    flowType: 'implicit',

    // A FROZEN TAB MUST NOT COST EVERY READ FIVE SECONDS (2026-09-03).
    //
    // Every PostgREST call routes through _getAccessToken() -> getSession(),
    // which serialises on a cross-tab Web Lock. That lock is right to exist:
    // two tabs refreshing one session can rotate the refresh token out from
    // under each other. But Chrome FREEZES background tabs, and this family
    // runs ~35 across three doors on this one origin — a frozen holder never
    // runs the code that would release it.
    //
    // auth-js 2.106 already recovers: on its own acquire timeout it STEALS the
    // orphaned lock (`{ steal: true }`, supabase/supabase#42505), which frees
    // it for everyone, so the cost is paid once rather than per call. The
    // defect is only the DEFAULT WINDOW — 5000ms, which does not fit:
    // bounded-read.js gives a whole read 6000ms, so a contended read spends
    // nearly all of its budget waiting and reports 'not-reached'. That is
    // exactly what Darrell's Properties card showed while the NAS was healthy,
    // PostgREST was serving, the database was answering, and the same URL
    // loaded perfectly in an incognito window with no sibling tab.
    //
    // 1200ms is generous for a real refresh round trip to the NAS (~100-300ms
    // measured), so live-tab contention still serialises exactly as before,
    // and it leaves 4.8s of the read budget for the read itself.
    //
    // MUST stay > 0 and well under READ_TIMEOUT_MS: 0 means "fail immediately
    // on any contention", a negative value means "wait forever" — the
    // permanent deadlock the vendor's own docs warn about. Gated by
    // auth-lock-window.test.js against bounded-read's real constant.
    lockAcquireTimeout: 1200,
  },
});
ownChannels(supabase); // a second watcher of a list hears its changes too
deafWhenLeft(supabase); // another app renewing its sign-in is not a sign-in here (DR-2642)


// -----------------------------------------------------------------------------
// Auth helpers — thin wrappers so call sites don't import supabase-js types
// directly. Keep these small; the goal is one obvious way to do each thing.
// -----------------------------------------------------------------------------

/**
 * Send a Royalty Link email — passwordless sign-in. Supabase emails the
 * user a one-tap link that, when clicked, lands back on emailRedirectTo
 * with a session in the URL.
 *
 * (We deliberately do NOT call this a "magic link." See the file-level
 *  comment above for why.)
 *
 * Caller is responsible for the email format (basic check) and for
 * surfacing the returned error to the user.
 */
export async function sendRoyaltyLink(email, { name } = {}) {
  const trimmed = (email || '').trim();
  if (!trimmed || !trimmed.includes('@')) {
    return { error: { message: 'Please enter a valid email address.' } };
  }

  // The redirect URL must be added to Supabase Auth → URL Configuration →
  // Redirect URLs in the dashboard, otherwise Supabase refuses to send the
  // link. We use the current page's origin + path so the same code works
  // on the Synology PWA URL, localhost dev, and any future church host.
  const redirectTo = window.location.origin + window.location.pathname;

  // A first-time signer-up via the link still gets their NAME on the account
  // (user metadata) — the link-first door collects it up front (DR: sign-in
  // your way), so the passwordless path is never a nameless profile.
  const options = { emailRedirectTo: redirectTo };
  const cleanName = (name || '').trim();
  options.data = { ...(cleanName ? { full_name: cleanName } : {}), ...signupApp() };
  const { data, error } = await supabase.auth.signInWithOtp({
    email: trimmed,
    options,
  });
  return { data, error };
}

// -----------------------------------------------------------------------------
// Email + password — the SIMPLE primary path (Darrell 2026-06-16). A profile is
// created at install (name + email + password) and the installed PWA stays signed
// in on the device. No link to click, nothing to break, nothing that looks like a
// virus. The Royalty Link / OAuth helpers above remain as fallbacks.
//
// IMPORTANT (Darrell's one dashboard action): for instant access at install,
// Supabase Auth → Providers → Email → "Confirm email" must be OFF, so signUp
// returns a live session immediately instead of waiting on a confirmation email
// (which would reintroduce the exact email round-trip we're removing). The
// password itself is the credential; RLS + roles are the real gate.
// -----------------------------------------------------------------------------

// SIGNING UP sets a new credential, so it may demand a strong one.
export function validateCredentials(email, password) {
  const e = (email || '').trim();
  if (!e || !e.includes('@')) return { error: { message: 'Please enter a valid email address.' } };
  if (!password || password.length < 8) return { error: { message: 'Password must be at least 8 characters.' } };
  return { email: e };
}

// SIGNING IN CHECKS AN EXISTING CREDENTIAL, AND MAY NOT SECOND-GUESS IT
// (2026-09-14, reported by Christina: "I can't get into the app on my Mac book").
//
// Her screen said "Password must be at least 8 characters." over a password she
// was typing correctly. Both sign-in and sign-up ran validateCredentials, so the
// SIGNUP minimum was being applied to a sign-in -- and her account's password is
// six characters, set when the minimum was lower (the phone+PIN path documents
// that same history below: Supabase's own default minimum is 6). The check ran
// BEFORE the network call, so the server was never asked. She was not failing to
// authenticate; she was being refused the chance to try, by her own app,
// permanently, with a message that read as her mistake.
//
// A client-side rule about credential STRENGTH belongs where a credential is
// CREATED. On sign-in the only thing the client can honestly judge is whether
// there is something to send; whether it is right is the server's answer to give.
// So this validates the address shape and a non-empty secret, and nothing else.
//
// Raising a password minimum must never lock out the accounts that predate it.
export function validateSignIn(email, password) {
  const e = (email || '').trim();
  if (!e || !e.includes('@')) return { error: { message: 'Please enter a valid email address.' } };
  if (!password) return { error: { message: 'Please enter your password.' } };
  return { email: e };
}

/**
 * Create an account at install: email + password, with the display name stored
 * in user_metadata. With "Confirm email" off, this returns a live session right
 * away → the person is in. Returns { data, error }.
 */
export async function signUpWithPassword(email, password, displayName) {
  const v = validateCredentials(email, password);
  if (v.error) return v;
  return supabase.auth.signUp({
    email: v.email,
    password,
    options: { data: { name: (displayName || '').trim() || null, ...signupApp() } },
  });
}

/**
 * Sign in an existing account with email + password. Returns { data, error }.
 * Uses validateSignIn, NOT validateCredentials: the signup minimum must never
 * decide whether an existing password is allowed to be tried (see above).
 */
export async function signInWithPassword(email, password) {
  const v = validateSignIn(email, password);
  if (v.error) return v;
  const first = await supabase.auth.signInWithPassword({ email: v.email, password });
  // Six digits may be the PIN of the phone on this account (DR-2377), and this email may be the second one of an account, with
  // its own password (0427). The way that always worked goes first.
  if (!first.error) return first;
  const second = await eitherWaySignIn(supabase, v.email, password);
  if (!second.error) return second;
  return second.error.reason === 'wait' && /^\d{6}$/.test(password) ? { ...second, error: { ...second.error, message: WAIT_WORDS } } : first;
}
const WAIT_WORDS = 'Too many tries from here just now. Your phone number with its PIN, your email with its password, and Google all still work.';

/** A phone number with the password of the email on the same account (DR-2377). */
export async function signInWithPhonePassword(rawPhone, password) {
  if (!normalizePhone(rawPhone)) return { error: { message: 'Please enter a valid phone number.' } };
  if (!password) return { error: { message: 'Please enter your password.' } };
  const r = await eitherWaySignIn(supabase, rawPhone, password);
  if (!r.error) return r;
  if (r.error.reason === 'wait') return { ...r, error: { ...r.error, message: WAIT_WORDS } };
  if (r.error.reason === 'no-match') return { ...r, error: { ...r.error, message: 'That number and password do not match an account.' } };
  return r;
}

// -----------------------------------------------------------------------------
// Phone + PIN sign-in (Darrell 2026-07-11: "can we allow a pin to begin instead
// of an email ... everyone doesn't have an email so cellphone and pin and etc").
//
// COMMUNITY-FIRST (commitment: the elderly, tech-novice COLG member is the first
// user): many people have a phone but no email. Supabase Auth requires SOME
// identifier, so we make the PHONE the identity and the PIN the credential —
// WITHOUT paying for SMS (Darrell's governed choice 2026-07-11: collected, not
// text-verified). The mechanism REUSES the existing email+password path via a
// SYNTHETIC, never-delivered identifier `<digits>@phone.poetech.us`; the real
// phone is stored in user_metadata so it is displayable + recoverable. Email is
// collected LATER (saveContactEmail) — optional, and it never blocks starting.
//
// SECURITY, stated plainly (DR-0100): the phone is NOT proven-owned (no SMS), so
// this is a family/church-TRUST identity, not a bank's. The PIN is the guard and
// Supabase Auth rate-limits sign-in attempts server-side (a 6-digit PIN is 1e6
// combinations behind that limit). Stronger later = SMS verify (costs money) or
// a longer PIN. The synthetic domain never receives mail, so it can never be a
// password-reset / account-takeover vector.
//
// ONE dashboard prerequisite (Darrell): Auth → Providers → Email "Minimum
// password length" must be ≤ 6 (6 is the Supabase default), or a 6-digit PIN is
// rejected at signup. Nothing else to configure — no SMS provider, no secrets.
// -----------------------------------------------------------------------------

// The synthetic-email domain — one place, so the mapping never drifts. It never
// receives mail; it only gives Supabase Auth a well-formed identifier.
export const PHONE_LOGIN_DOMAIN = 'phone.poetech.us';

export { normalizePhone };

// The Supabase identifier for a phone login. Pure; '' in → '' out.
export function phoneLoginEmail(rawPhone) {
  const d = normalizePhone(rawPhone);
  return d ? `${d}@${PHONE_LOGIN_DOMAIN}` : '';
}

// Validate phone + PIN before any network call. A PIN is 6 digits (meets the
// Supabase default 6-char minimum). Returns { email (synthetic), pin } or
// { error }. Pure.
export function validatePhonePin(rawPhone, pin) {
  const email = phoneLoginEmail(rawPhone);
  if (!email) return { error: { message: 'Please enter a valid phone number.' } };
  const p = String(pin || '');
  if (!/^\d{6}$/.test(p)) return { error: { message: 'Your PIN must be 6 digits.' } };
  return { email, pin: p };
}

/**
 * Create an account with phone + PIN. Reuses signUp; the real phone + method go
 * in user_metadata so the app can greet "(xxx) xxx-xxxx" and offer to add an
 * email later. Returns { data, error }.
 */
export async function signUpWithPhonePin(rawPhone, pin, displayName) {
  const v = validatePhonePin(rawPhone, pin);
  if (v.error) return v;
  const made = await supabase.auth.signUp({
    email: v.email,
    password: v.pin,
    options: { data: {
      name: (displayName || '').trim() || null,
      phone: normalizePhone(rawPhone),
      login_method: 'phone-pin',
      ...signupApp(),
    } },
  });
  // The number is already on an account that also has an email (DR-2377): open that one
  // when the PIN is its own, and never start a second.
  if (!made.error) return made;
  const there = await phoneSignIn(supabase, rawPhone, v.pin);
  if (!there.error) return there;
  return /already|saving new user|phone_already/i.test(String(made.error.message || ''))
    ? { data: { session: null }, error: { message: 'That number already has an account. Tap "Already have a profile? Sign in" and use its PIN.' } }
    : made;
}

/** Sign in an existing phone + PIN account. Returns { data, error }. */
export async function signInWithPhonePin(rawPhone, pin) {
  const v = validatePhonePin(rawPhone, pin);
  if (v.error) return v;
  // The way that has always worked goes first. An account that also has an email answers
  // to the second (DR-2377).
  const first = await supabase.auth.signInWithPassword({ email: v.email, password: v.pin });
  if (!first.error) return first;
  const second = await phoneSignIn(supabase, rawPhone, v.pin);
  if (!second.error) return second;
  return second.error.reason === 'wait' ? second : first;
}

/**
 * "Add your email later" — stores a real contact email in user_metadata WITHOUT
 * the Supabase secure-email-change round-trip (the synthetic login email never
 * receives mail, so an email-change confirmation could never be clicked).
 * Promoting this contact email to a real LOGIN identity is a separate, explicit
 * step routed for later. Returns { data, error }.
 */
export async function saveContactEmail(email) {
  const e = (email || '').trim();
  if (!e || !e.includes('@')) return { error: { message: 'Please enter a valid email address.' } };
  return supabase.auth.updateUser({ data: { contact_email: e } });
}

// -----------------------------------------------------------------------------
// Promote a phone+PIN account to ALSO log in by a real, VERIFIED email.
// -----------------------------------------------------------------------------
// This is the DR-0172 follow-up — BUILT, not deferred to a re-review date no one
// owned (Darrell 2026-07-13: "we should have NO FOLLOWUP LATER"). The key fact
// that made "merging" sound hard: it is NOT a merge. A phone user adding their
// email has only ever had ONE account. updateUser({ email }) attaches the email
// to that SAME user id — the id never changes, so the phone-number → unique-ID
// mapping is preserved exactly (the deterministic synthetic identifier still
// resolves to the same row). Supabase emails a confirmation link to the new
// address; clicking it makes that email the account's VERIFIED login identifier,
// which UPGRADES the account (a collected-not-verified phone identity becomes a
// proven-owned email one) with no SMS and no second account. The phone stays in
// user_metadata for greeting + recovery. After confirmation the person signs in
// with email + PIN. Front-door identity = Tier C (DR-0172): this rides behind
// the Governor reviewer pass, never the auto-merge lane.

// The friendly domain check — a real email is never the synthetic placeholder.
export function isSyntheticPhoneEmail(email) {
  return typeof email === 'string' && email.endsWith('@' + PHONE_LOGIN_DOMAIN);
}

// Is this session a phone+PIN account whose login identifier is still the
// synthetic phone email (no real email attached yet)? Pure.
export function isPhoneLoginSession(session) {
  const email = session && session.user ? session.user.email : '';
  const method = session && session.user && session.user.user_metadata
    ? session.user.user_metadata.login_method : undefined;
  // Once a real email is on the account it is no longer phone-only, however it began (DR-2377).
  return isSyntheticPhoneEmail(email || '') || (!email && method === 'phone-pin');
}

// The friendly identity label for the signed-in strip + admin list: a phone user
// sees their formatted number, NEVER the raw <digits>@phone.poetech.us; everyone
// else sees their email. Pure. (Fixes the ugly synthetic address in the Access
// & Usage list.)
export function identityLabel(session) {
  if (!session || !session.user) return '';
  if (isPhoneLoginSession(session)) {
    const meta = session.user.user_metadata || {};
    const phone = meta.phone || (session.user.email || '').split('@')[0];
    return formatPhoneDisplay(phone);
  }
  return session.user.email || '';
}

/**
 * Attach a real, verified login email to the CURRENT account (same user id — not
 * a merge). Supabase sends a confirmation link to the address; the account gains
 * email login once it's clicked. Returns { data, error }. Rejects the synthetic
 * placeholder so a phone user can't "add" the fake address.
 */
export async function promoteEmailToLogin(email) {
  const e = (email || '').trim();
  if (!e || !e.includes('@')) return { error: { message: 'Please enter a valid email address.' } };
  if (isSyntheticPhoneEmail(e)) {
    return { error: { message: 'That is the placeholder address — enter your real email.' } };
  }
  const redirectTo = window.location.origin + window.location.pathname;
  return supabase.auth.updateUser({ email: e }, { emailRedirectTo: redirectTo });
}

/**
 * Initiate the Google OAuth sign-in flow. The browser navigates away to
 * Google's consent screen, then back to our app via the Supabase callback
 * (/auth/v1/callback → our redirectTo) — supabase-js parses the PKCE
 * code from the URL and stores the session automatically.
 *
 * No email is sent during this flow, so it bypasses the email rate limit
 * and is the recommended primary sign-in path for family + church users.
 * The Royalty Link email path remains available as a fallback for users
 * without a Google account.
 */
export async function signInWithGoogle() {
  if (googleDirectHere()) {
    window.location.assign(await googleAddress()); // no secret, and back to this very page (DR-2521)
    return { data: {}, error: null };
  }
  const redirectTo = window.location.origin + window.location.pathname;
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });
}

/**
 * Initiate the Apple OAuth sign-in flow (multi-point auth P1, added 2026-06-14).
 * Same shape as signInWithGoogle: the browser navigates to Apple's consent
 * screen, then back via the Supabase callback. The session returns as a URL
 * fragment under the implicit flow, so it works cross-device like the rest.
 *
 * REQUIRES one-time dashboard + Apple Developer setup (Darrell):
 *   - Apple Developer: a Services ID + Sign in with Apple key (the private .p8).
 *   - Supabase Dashboard -> Authentication -> Providers -> Apple: enable, paste
 *     the Services ID (client id) and the generated client secret JWT, add the
 *     Supabase callback URL to the Apple Services ID's Return URLs.
 * Until that is done the button surfaces Apple's "provider not enabled" error;
 * the email Royalty Link and Google paths remain fully available (no lockout).
 */
export async function signInWithApple() {
  const redirectTo = window.location.origin + window.location.pathname;
  return supabase.auth.signInWithOAuth({
    provider: 'apple',
    options: { redirectTo },
  });
}

/**
 * Account linking (one person = one account across providers). Supabase links
 * identities that share the same VERIFIED email automatically when "Link
 * accounts with the same email" is enabled in the dashboard (Authentication ->
 * Settings). This helper is the MANUAL path: a signed-in user attaches an
 * additional provider (e.g. add Apple to an account created with Google) so all
 * providers resolve to the same user id and the same RLS-scoped instance.
 *
 * @param {'google'|'apple'} provider
 */
export async function linkIdentity(provider) {
  const redirectTo = window.location.origin + window.location.pathname;
  return supabase.auth.linkIdentity({ provider, options: { redirectTo } });
}

// -----------------------------------------------------------------------------
// The boot-gate's bounded fallback — read the persisted session from storage
// WITHOUT the network/lock path getSession() takes (2026-07-13).
// -----------------------------------------------------------------------------
// The "left the tab open, came back to a white screen after a while" hang:
// on the public host the app renders NOTHING until the first getSession()
// resolves (access-gate.js → the 'loading' blank). But getSession() can block
// INDEFINITELY in exactly the return-after-time case:
//   - the stored access token has expired, so init triggers a NETWORK refresh
//     before it resolves — a congested network stalls it; and/or
//   - supabase-js's cross-tab Navigator lock is held by a frozen/discarded tab
//     (several poetech.us tabs open), so the lock is never released.
// Either one strands the boot gate on blank forever — and nothing is rendered
// to tap, so no in-app button can recover it. The session itself is fine: the
// refresh token is sitting in localStorage. So we read it DIRECTLY (synchronous,
// no network, no lock) to render from the last-known session at once; the real
// getSession()/refresh reconciles in the background, and a genuinely-dead
// session still falls to the sign-in gate via the SIGNED_OUT recovery path.
// Pure + injectable so it is unit-testable without a live client.

/**
 * Synchronously read the persisted Supabase session from a Storage-like object
 * (defaults to window.localStorage). supabase-js persists it under the key
 * `sb-<project-ref>-auth-token`; we match by shape so no ref is needed. Returns
 * the session object or null. Best-effort — never throws (blocked/malformed
 * storage → null).
 */
export function readPersistedSession(store, ownKey) {
  // THE FAMILY SAMPLE HAS NO SESSION (DR-1638): a family member's real sign-in
  // stays stored, but the sample tab never reads it into the app.
  if (!store && SUPABASE_ISOLATED && !SUPABASE_CONFIG.preview) return null;
  if (!store && leftHere()) return null; // signed out of this app, still signed in to the others (DR-2642)
  try {
    const ls = store || (typeof window !== 'undefined' ? window.localStorage : null);
    if (!ls || typeof ls.length !== 'number') return null;
    const parse = (raw) => {
      if (!raw) return null;
      let parsed;
      try { parsed = JSON.parse(raw); } catch (_) { return null; }
      // v2 stores the session object directly; v1 wrapped it in { currentSession }.
      const session = parsed && parsed.currentSession ? parsed.currentSession : parsed;
      return session && session.access_token && session.user ? session : null;
    };
    // THE CLIENT'S OWN SLOT ONLY (DR-1617). The cutover left a SECOND
    // sb-*-auth-token on every device that signed in before it: hosted's
    // `sb-<ref>-auth-token` beside the sovereign `sb-poetech-auth-token`. The
    // shape scan returned whichever came first in storage order, so the boot
    // could paint an OLD session (another person's, on a shared tablet), and
    // getSession() then reconciled to the real one or to null: signed in,
    // signed out, signed in, under the wrong name. When the caller knows the
    // client's key, nothing else is read.
    // Every real caller reads window storage, so it defaults to the client's
    // own key; a test handing in its own store keeps the shape scan.
    const key = ownKey !== undefined ? ownKey : (store ? undefined : ownStorageKey());
    if (key) return parse(ls.getItem(key));
    for (let i = 0; i < ls.length; i++) {
      const key = ls.key(i);
      if (!key || !/^sb-.*-auth-token$/.test(key)) continue;
      const session = parse(ls.getItem(key));
      if (session) return session;
    }
  } catch (_) { /* storage blocked / SecurityError → treat as no session */ }
  return null;
}

/** The storage slot this client really persists under (supabase-js sets it from the URL). */
function ownStorageKey() {
  try { return supabase.auth && typeof supabase.auth.storageKey === 'string' ? supabase.auth.storageKey : undefined; } catch (_) { return undefined; }
}

/**
 * Bounded initial auth resolution for onAuthChange. Fires `emit` with the
 * persisted session IMMEDIATELY (storage read — synchronous, can't hang), then
 * reconciles with getSession() when/if it resolves. Guarantees `emit` runs at
 * least once synchronously, so a hung getSession() can NEVER strand the boot
 * gate on a white screen. Injectable (getSession, readStored) for tests.
 *
 * @param {(session: object|null) => void} emit
 * @param {{ getSession: () => Promise<any>, readStored: () => (object|null) }} io
 */
export function resolveInitialSession(emit, { getSession, readStored }) {
  let stored;
  try { stored = readStored(); } catch (_) { stored = null; }
  emit(stored ?? null); // immediate + bounded — the gate resolves no matter what
  try {
    Promise.resolve(getSession())
      .then((res) => {
        const s = res && res.data ? res.data.session : undefined;
        // A FAILED REFRESH IS NOT A SIGN-OUT (DR-1618). auth-js getSession()
        // answers { session: null, error } when the access token has expired
        // and the refresh could not reach the server (TypeError: Failed to
        // fetch), while the sign-in is still saved on the device. Emitting that
        // null painted the signed-out front page until the road came back:
        // signed in, signed out, signed in. A null that carries an error, with
        // the session still stored, keeps the session; a real sign-out clears
        // storage, and onAuthStateChange still reports it.
        if (s === null && res && res.error) {
          let still;
          try { still = readStored(); } catch (_) { still = null; }
          if (still) return;
        }
        if (s !== undefined) emit(s ?? null); // reconcile with the source of truth
      })
      .catch(() => { /* keep the optimistic read; onAuthStateChange corrects later */ });
  } catch (_) { /* getSession threw synchronously — the storage read already fired */ }
}

// True during the window around a user-initiated sign-out. The auth guard
// reads this so a DELIBERATE sign-out clears immediately, while a transient
// SIGNED_OUT (PWA resume / rotated-token race) gets the recovery refresh first.
//
// A TIME WINDOW, not a consumed boolean (the "can't log out" fix, Darrell's
// fold 2026-07-24): the SIGNED_OUT event fans out to EVERY onAuthChange
// subscriber (the monolith, HeaderAuthButton, AuthBanner, ...). The old
// capture-and-reset let only the FIRST subscriber see deliberate=true; every
// later subscriber read false, treated the user's own sign-out as transient,
// and its recovery refreshSession() could land before the server revoke —
// re-persisting the session and signing the whole app back in. Within this
// window, ALL subscribers agree the sign-out is deliberate; a real transient
// logout in the same few seconds is correctly not "recovered" either, because
// the user just asked to leave. Exported for tests.
const DELIBERATE_SIGNOUT_WINDOW_MS = 15000;
let deliberateSignOutUntil = 0;

export function isDeliberateSignOutActive(now = Date.now()) {
  return now < deliberateSignOutUntil;
}

/** Sign-out ends this device's session only (DR-1779). Exported for tests. */
export const SIGN_OUT_SCOPE = 'local';

/**
 * Sign out of the app you are in, and only it (DR-2642). The other apps on this
 * device stay signed in. The page opens again signed out.
 */
export function signOutHere({ reload = () => window.location.reload() } = {}) {
  forgetAllKept();
  if (!leaveDoor(hereDoor())) return signOut().then(reload, reload); // a phone that keeps nothing: the whole way out
  recordSignOut({ cause: SIGN_OUT_CAUSES.mine });
  reload();
  return Promise.resolve();
}

/** Sign the user out of every app on this device. Returns the supabase-js result. */
export async function signOut() {
  enterAllDoors(); // no app is left remembering an old goodbye
  forgetAllKept(); // a shared phone keeps nothing of the person who left (DR-2452)
  // Open the window BEFORE calling signOut() so the SIGNED_OUT event it emits
  // is treated as deliberate by every subscriber (no recovery attempt).
  deliberateSignOutUntil = Date.now() + DELIBERATE_SIGNOUT_WINDOW_MS;
  try {
    // THIS DEVICE ONLY (DR-1779). supabase-js defaults to scope 'global', which
    // ends every session the account holds: pressing Sign out on the TV or the
    // laptop signed the phone out too, at its next renewal, with no word why.
    // 'local' ends this device's session on the server and clears it here.
    return await supabase.auth.signOut({ scope: SIGN_OUT_SCOPE });
  } catch (e) {
    // The global sign-out needs the network (server-side token revoke). If it
    // throws — offline, congested church wifi — the user still asked to LEAVE:
    // fall back to a local-scope sign-out, which clears the persisted session
    // on this device without the server round-trip. Never strand "Log out"
    // doing nothing. The window stays open: the sign-out remains deliberate.
    try { await supabase.auth.signOut({ scope: 'local' }); } catch (_) { /* storage-level failure — nothing left to clear */ }
    throw e;
  }
}

/**
 * Subscribe to auth state changes. Returns the unsubscribe function so the
 * caller can clean up on unmount. The callback receives the current
 * session (or null when signed out).
 *
 * Usage in a React effect:
 *   useEffect(() => onAuthChange(setSession), []);
 */
export function onAuthChange(callback) {
  // Fire immediately with the current session so callers don't need a separate
  // getSession() call — but resolve it with a BOUND (read storage first, then
  // reconcile with getSession) so a hung getSession() can never strand the app
  // on the blank boot gate. This is the fix for the "left the tab open, came
  // back to a white screen after a while" resume hang: getSession() blocks on an
  // expired-token network refresh / cross-tab lock, and the gate waits on it
  // forever. See readPersistedSession + resolveInitialSession above.
  resolveInitialSession(callback, {
    getSession: () => supabase.auth.getSession(),
    readStored: () => readPersistedSession(),
  });

  // Re-arm the background token refresher whenever the app/tab returns to the
  // foreground. A PWA resume or a long-backgrounded tab lets the service
  // worker pause supabase-js's auto-refresh timer; without re-arming, a phone
  // picked up after hours wakes with a dead timer and the very next auth event
  // looks like a sign-out. startAutoRefresh() is idempotent and safe to call
  // repeatedly. (Pairs with the resolveAuthSession recovery below — re-arming
  // PREVENTS the stale-timer logout; recovery CATCHES the ones that slip past.)
  const rearmAutoRefresh = () => {
    try {
      const visible =
        typeof document === 'undefined' || document.visibilityState === 'visible';
      if (visible && typeof supabase.auth.startAutoRefresh === 'function') {
        supabase.auth.startAutoRefresh();
      }
    } catch (_) {
      // best-effort; never let a re-arm failure throw into a UI event handler
    }
  };
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', rearmAutoRefresh);
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('focus', rearmAutoRefresh);
  }

  const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
    // Fast path: a live session, or any non-logout event, passes straight
    // through unchanged.
    // A NULL THAT IS NOT A SIGN-OUT KEEPS THE STORED SESSION (DR-1620). auth-js
    // emits INITIAL_SESSION with null whenever getSession() errors, a failed
    // fetch included (GoTrueClient _emitInitialSession), while the sign-in is
    // still stored. Passing that null painted the signed-out front page and
    // then the profile picker until the road answered. Only SIGNED_OUT (below,
    // with its recovery) or an empty store reads as signed out.
    if (!session && event !== 'SIGNED_OUT' && readPersistedSession()) return;
    if (!isPossibleLogout(event, session)) {
      callback(session ?? null);
      return;
    }

    // A null / SIGNED_OUT event. Read the deliberate WINDOW (no reset): every
    // subscriber — first or last to run — sees the same intent for this event,
    // so no subscriber's recovery refresh can resurrect a session the user
    // just asked to end (the fold "can't log out" bug, 2026-07-24).
    const deliberate = isDeliberateSignOutActive();

    // Defer the recovery refresh: calling supabase.auth.* synchronously inside
    // the onAuthStateChange callback can deadlock on supabase-js's internal
    // auth lock. setTimeout(…, 0) runs it after the callback returns.
    setTimeout(async () => {
      const out = await resolveAuthSession(
        event,
        session ?? null,
        supabase.auth,
        { deliberate },
      );
      // This device remembers why it was signed out (DR-1779).
      if (!out.session && out.cause) recordSignOut({ cause: out.cause, status: out.status, code: out.code });
      callback(out.session);
    }, 0);
  });

  return () => {
    sub.subscription.unsubscribe();
    if (typeof document !== 'undefined' && document.removeEventListener) {
      document.removeEventListener('visibilitychange', rearmAutoRefresh);
    }
    if (typeof window !== 'undefined' && window.removeEventListener) {
      window.removeEventListener('focus', rearmAutoRefresh);
    }
  };
}

// --- DM key on sign-in (0118/0124; Darrell 2026-07-28) -----------------------
// The Messages footer used to promise "their first Messages visit creates
// their encryption key" — which meant a member who signed in but never opened
// Messages could not be encrypted TO. Publish the device's public DM key once
// per signed-in user per page load, at sign-in itself, so every signed-in
// member is sealable-to from their first session. Fire-and-forget: a failure
// degrades to the existing honest plaintext fallback (direct-messages-sync).
// Dynamic import avoids a module cycle; skipped under tests.
const publishedDmKeyFor = new Set();
function publishDmKeyOnSignIn(session) {
  const userId = session?.user?.id;
  if (!userId || publishedDmKeyFor.has(userId)) return;
  if (typeof window === 'undefined') return;
  try { if (import.meta.env && import.meta.env.TEST) return; } catch (_) { /* not vitest */ }
  publishedDmKeyFor.add(userId);
  import('./direct-messages-sync.js')
    .then((m) => m.publishDmPublicKey())
    .catch(() => { publishedDmKeyFor.delete(userId); });
}
try {
  supabase.auth.onAuthStateChange((event, session) => {
    if (session?.user?.id) setTimeout(() => publishDmKeyOnSignIn(session), 0);
  });
  setTimeout(() => publishDmKeyOnSignIn(readPersistedSession()), 0);
} catch (_) { /* auth unavailable (tests/SSR) — Messages still publishes on open */ }

// WITH NO SIGNAL, WHO YOU ARE COMES FROM THE PHONE (DR-2452). Every page that asks for the session gets the saved one after
// a moment; the client's own requests keep waiting for a renewed key, through the seam they already read it from.
keptFor(() => { const s = readPersistedSession(); return (s && s.user && s.user.id) || null; });
if (supabase.auth && typeof supabase.auth.getSession === 'function' && typeof supabase._getSessionToken === 'function') {
  const live = supabase.auth.getSession.bind(supabase.auth);
  supabase._getSessionToken = async () => { const { data } = await live(); return (data && data.session && data.session.access_token) || null; };
  supabase.auth.getSession = () => sessionSoon(live, readPersistedSession);
}

export default supabase;
