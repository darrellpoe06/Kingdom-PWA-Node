// =============================================================================
// signup-metrics — platform-wide signup visibility (Darrell 2026-06-29)
// =============================================================================
// "Real people are creating accounts on poetech.us and I can't see who or why,
// and I need to KNOW my private data isn't exposed to them."
//
// The Access & Usage surface reads through RLS, so it can only show people in an
// instance the steward belongs to — it is structurally blind to the self-serve
// `u-*` instances strangers create on sign-up. This module is the GOVERNOR's
// cross-instance window: it calls the SECURITY DEFINER admin_signup_metrics()
// RPC (gated at the DB to the poe-family circle) and shapes its result for the
// Platform Signups section of AccessUsageMetrics.jsx.
//
// Every number here is REAL (DR-0076): the RPC counts auth.users + instance_
// members on the live cloud DB. This module NEVER fabricates a count — when the
// caller is not authorized, or the RPC is not yet on cloud, it returns an honest
// status the UI renders as-is. Pure helpers are isolated + unit-tested so the
// shaping logic is verified independent of the network.
// =============================================================================
import { DOORS } from './app-doors.js';
import { relativeTime } from './access-metrics.js';
import { restRpc, readSnapshotToken } from './access-metrics-sync.js';
import { isPhoneDoorEmail, phoneDoorDigits, formatPhone } from './member-contact.js';

// ── fetch ────────────────────────────────────────────────────────────────────
// Returns a discriminated status object — never throws, never paints:
//   { status: 'signed-out' }                       — no session
//   { status: 'unauthorized' }                     — signed in, not a governor
//   { status: 'unavailable', error }               — RPC missing / transient
//   { status: 'ready', data }                      — real metrics payload
export async function fetchSignupMetrics() {
  // Read the token from the persisted session (synchronous, NO navigator.locks) and
  // call the RPC via direct REST — bypassing the Supabase client's cross-tab lock
  // that a wedged PoeTech tab can hold (Darrell 2026-07-22). Bounded by restRpc's
  // AbortController, so this never strands the SIGNUPS tab on "Loading…" (DR-0076).
  const token = readSnapshotToken();
  if (!token) return { status: 'signed-out' };

  try {
    const { data, error } = await restRpc('admin_signup_metrics', {}, token);
    if (error) {
      // 42501 = our in-function "not authorized" raise (insufficient_privilege).
      // PostgREST may also surface it as code 'P0001' (raise) — match on text too.
      const code = error.code || '';
      const msg = (error.message || '').toLowerCase();
      if (code === '42501' || msg.includes('not authorized')) {
        return { status: 'unauthorized' };
      }
      return { status: 'unavailable', error };
    }
    return { status: 'ready', data: data || null };
  } catch (e) {
    return { status: 'unavailable', error: e };
  }
}

// ── pure shaping ───────────────────────────────────────────────────────────────

// The headline tiles for the Platform Signups section. Driven entirely by the
// RPC summary object; missing keys read 0 (honest — an absent count is zero, not
// blank). Returns [{ label, value, sub }].
export function summaryTiles(summary) {
  const s = summary || {};
  const n = (k) => (typeof s[k] === 'number' ? s[k] : 0);
  // OUR OWN INSTRUMENTS ARE NOT PEOPLE (DR-1075). The counts arrive already
  // excluding them, so the tile is right by construction rather than by a
  // subtraction here — two places computing one number is how they drift. The
  // sub-line SAYS the exclusion happened, because a number that silently drops
  // rows is its own kind of lie.
  const probes = n('our_probes');
  const ours = probes ? ` · ${probes} of ours not counted` : '';
  return [
    { label: 'Total accounts', value: n('total_accounts'),
      sub: `${n('family_members')} family · ${n('church_members')} church${ours}` },
    { label: 'Public signups', value: n('self_serve_signups'),
      sub: 'own private space' },
    { label: 'New (7d)', value: n('signups_7d'),
      sub: `${n('signups_30d')} in 30d` },
    { label: 'Active (7d)', value: n('active_7d'),
      sub: `${n('returned')} ever returned` },
  ];
}

// Human label + tone for an instance category. Tone keys are theme-agnostic
// (the component maps them to its palette).
const CATEGORY_META = {
  'self-serve':    { label: 'Public signup', tone: 'new' },
  family:          { label: 'Family',        tone: 'trusted' },
  church:          { label: 'Church',        tone: 'church' },
  // OURS (DR-1075). The site-health witness's own account, which signs in every
  // 6 hours forever. It is on the roster, labelled, and counted in none of the
  // people tiles — because the question "who is this and what is it doing
  // daily?" should be answered by the row, not by an investigation.
  'our-probe':     { label: 'Our own probe', tone: 'neutral' },
  other:           { label: 'Other',         tone: 'neutral' },
  unprovisioned:   { label: 'No space yet',  tone: 'pending' },
  unknown:         { label: 'Unknown',       tone: 'neutral' },
};

/**
 * What a row IS, in one sentence, for the rows a person cannot identify by
 * looking. Empty for an ordinary account — a real person needs no explaining.
 */
export function whatItIs(category, { lastAt = null, nowMs = 0 } = {}) {
  if (category !== 'our-probe') return '';
  const said = 'Not a person. It is our own check, with no AI in it: it signs in a few times a day to prove a real person still can. Not counted in the totals above.';
  // The row said it signed in every 6 hours under a sign-in two months old (DR-2536). It says what the date says.
  const quiet = lastAt && nowMs - Date.parse(lastAt) > 36 * 3600 * 1000;
  return quiet ? `${said} It has stopped signing in, so this is not being proved. That needs fixing.` : said;
}

export function categoryLabel(cat) {
  return (CATEGORY_META[cat] || CATEGORY_META.unknown).label;
}
export function categoryTone(cat) {
  return (CATEGORY_META[cat] || CATEGORY_META.unknown).tone;
}

// Mask an email for shoulder-surfing safety: keep the first char + domain.
//   "jane.doe@gmail.com" -> "j…@gmail.com".  Falsy -> '(no email)'.
export function maskEmail(email) {
  const e = String(email || '').trim();
  if (!e) return '(no email)';
  const at = e.indexOf('@');
  if (at <= 0) return e;            // not an address shape — show as-is
  const first = e[0];
  const domain = e.slice(at);      // includes '@'
  return `${first}…${domain}`;
}

// The account's EFFECTIVE last-active time: the later of "last authenticated"
// (auth.users.last_sign_in_at, the auth stamp) and "last seen in the app"
// (member_presence.last_seen_at, the real activity heartbeat). The RPC (0079)
// already computes this as last_active_at; we still fall back here so an older
// payload — or a row with only the auth stamp — degrades honestly instead of
// reading "never". Returns an ISO string or null (never fabricated).
//
// WHY THIS MATTERS: a persistent PWA session refreshes its token silently and
// does NOT bump last_sign_in_at, so a user active daily can carry a two-week-old
// sign-in stamp. last_active_at reflects real use; last_sign_in_at alone did not.
export function lastActiveAt(row) {
  const r = row || {};
  return r.last_active_at || r.last_sign_in_at || null;
}

// Has this account come back at least once since creating it? (returned vs.
// signed-up-and-vanished). Measured against the effective last-active, so a
// silently-refreshed session still counts as returned. Real timestamps only.
export function hasReturned(row) {
  if (!row || !row.created_at) return false;
  const activeIso = lastActiveAt(row);
  if (!activeIso) return false;
  const last = Date.parse(activeIso);
  const made = Date.parse(row.created_at);
  if (Number.isNaN(last) || Number.isNaN(made)) return false;
  return last - made > 5 * 60 * 1000; // > 5 min after creation
}

// Active within the last few minutes — "using the app right now". Drives the
// "active now" readout so a signed-in-this-minute member never reads as absent.
const ACTIVE_NOW_MS = 10 * 60 * 1000; // 10 min heartbeat-freshness window
export function isActiveNow(row, nowMs) {
  const activeIso = lastActiveAt(row);
  if (!activeIso) return false;
  const last = Date.parse(activeIso);
  if (Number.isNaN(last)) return false;
  return (nowMs - last) <= ACTIVE_NOW_MS && (nowMs - last) >= -ACTIVE_NOW_MS;
}

// A phone-door account's "email" is the phone it signs in with, not a mailbox
// (member-contact.js). Printing `12173900498@phone.poetech.us` in the place an
// email goes states something false about how to reach the person; this reads
// it as the phone it is. Masked, only the last four digits show.
export function reachOf(email, mask = false) {
  const e = String(email || '').trim();
  if (isPhoneDoorEmail(e)) {
    const d = phoneDoorDigits(e);
    const shown = mask ? `phone ending ${d.slice(-4)}` : formatPhone(d);
    return { phoneDoor: true, phone: d, text: `${shown} · signs in by phone` };
  }
  return { phoneDoor: false, phone: '', text: mask ? maskEmail(e) : (e || '(no email)') };
}

// The account's OWN name, or null when the "name" is only its identifier: the
// phone door names an account by the digits of its address (0140 falls back
// to the local part of the email), so `14472209779` is not a name anybody
// chose, and showing it as one hid the contact's real name beside it
// (Darrell's screenshot, 2026-10-09: digits first, "in your contacts as
// Christyn Poe" after). An email's local part is the same non-name.
export function ownNameOf(displayName, email) {
  const n = String(displayName || '').trim();
  if (!n) return null;
  const e = String(email || '').trim().toLowerCase();
  const bare = n.replace(/[\s().+-]/g, '');
  if (/^\d+$/.test(bare)) return null;                                  // digits, however punctuated
  if (e && n.toLowerCase() === e) return null;                          // the whole address
  // The local part of a PHONE-DOOR address is the digits again; an ordinary
  // email's local part may be a name the person chose, so it stays.
  if (isPhoneDoorEmail(e) && n.toLowerCase() === e.slice(0, e.indexOf('@'))) return null;
  return n;
}

// Shape one RPC signup row into the fields the list renders. `mask` toggles
// email masking; `nowMs` stamps relative times once per render.
const RENTAL_ROLE = { manager: 'Poe Properties manager', field_worker: 'Poe Properties worker', tenant: 'Poe Properties tenant', household: 'Poe Properties household' };
export const rentalRoles = (row) => (Array.isArray(row && row.rental_roles) ? row.rental_roles : []).map((k) => RENTAL_ROLE[k]).filter(Boolean);
/** Every space a person holds a place in, by its name: "Moore Divahs, owner" (DR-2489). */
export const placesOf = (row) => (Array.isArray(row && row.places) ? row.places : []).filter((p) => p && p.name).map((p) => `${p.name}, ${p.role}`);
/** `known_as`: which app a person with no seat came to, and as what (knownAs, who-is-who.js): "Poe Properties tenant". */
/** What the badge says. "Other" told nobody anything: a person with a place wears its name, and a rental role is a place too. */
export const badgeOf = (r) => {
  const rentals = rentalRoles(r);
  if (rentals.length && ['unprovisioned', 'self-serve'].includes(r.category)) return rentals.join(', ');
  if (r.category === 'self-serve' && r.signed_up_in) return `${DOORS.find((d) => d.key === r.signed_up_in)?.label || r.signed_up_in} signup`; // which app, not only that it was public (DR-2536)
  return (r.category === 'other' && placesOf(r)[0]) || (r.category === 'unprovisioned' && r.known_as) || categoryLabel(r.category);
};

/** `doors`: when each app was opened (person-onboarding.js). An app opened today is a person active today. */
export function signupRowView(row, nowMs, mask = false, doors = null) {
  const opened = doors && doors.doors ? [...doors.doors.values()].map((d) => d.lastAt).filter(Boolean).sort().pop() : null;
  const r = { ...(row || {}) };
  if (opened && (!lastActiveAt(r) || Date.parse(opened) > Date.parse(lastActiveAt(r)))) r.last_active_at = opened;
  const activeIso = lastActiveAt(r);
  const reach = reachOf(r.email, mask);
  // An email account's own cells, beside the email (DR-2377, 0403). A phone account already says its number.
  const cells = reach.phoneDoor ? [] : (Array.isArray(r.phones) ? r.phones : []).map((p) => (mask ? `phone ending ${String(p).slice(-4)}` : formatPhone(p)));
  // Every email that is theirs: a phone account's own, and any other they joined (DR-2536).
  const emails = [...new Set([reach.phoneDoor ? r.told_email : null, ...(Array.isArray(r.other_emails) ? r.other_emails : [])].filter((e) => e && !isPhoneDoorEmail(e)).map((e) => reachOf(e, mask).text))];
  return {
    emails,
    userId: r.user_id || null,
    name: ownNameOf(r.display_name, r.email),
    email: reach.text,
    rawEmail: r.email || null,
    phoneDoor: reach.phoneDoor,
    phone: reach.phone || (Array.isArray(r.phones) && r.phones[0]) || '',
    cells,
    category: r.category || 'unknown',
    // Someone with a rental role has a place here, seat or not (DR-2473).
    categoryLabel: badgeOf(r),
    beganIt: !!r.began_it,
    places: placesOf(r),
    categoryTone: categoryTone(r.category),
    // Says on the row what it is, when a person could not otherwise tell.
    whatItIs: whatItIs(r.category, { lastAt: activeIso, nowMs }),
    isOurs: r.category === 'our-probe',
    instanceType: r.instance_type || null,
    role: r.role || null,
    joined: relativeTime(r.created_at, nowMs),
    // "last active" = effective last-active (auth stamp OR live heartbeat).
    lastSeen: activeIso ? relativeTime(activeIso, nowMs) : 'never',
    activeNow: isActiveNow(r, nowMs),
    returned: hasReturned(r),
    emailConfirmed: !!r.email_confirmed,
  };
}

// Order the signup list for the governor's eye: newest accounts first. The RPC
// already returns created_at DESC, but re-assert it so the view never depends on
// server order. Pure; returns a new array.
export function sortSignups(rows) {
  return [...(rows || [])].sort((a, b) => {
    const ta = Date.parse((a && a.created_at) || '') || 0;
    const tb = Date.parse((b && b.created_at) || '') || 0;
    return tb - ta;
  });
}
