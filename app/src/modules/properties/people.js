// =============================================================================
// people — who is on this door, by NAME (DR-0869)
// =============================================================================
// Darrell, 2026-10-10, standing on the PEOPLE tab of a door with the invite
// panel open, a role dropdown reading "1099 worker", and his own cell number
// typed in: "Need to be able to add users... 1099 workers... etc..." and then,
// one word, four exclamation marks: "Names?!!!!"
//
// TRACED (DR-0219). The name was never asked for. The column exists
// (property_access_invites.display_name), the writer accepts it
// (cloud.js inviteToProperties, `displayName`), the Dispatch roster READS it
// first (dispatch-roster.js:43) and the signed contractor document prints it
// (documents.js:286) — and the one form a landlord actually invites from had
// no name field and passed no displayName. So every person invited from inside
// the Poe Properties door became a phone number: a phone number in the
// Dispatch picker, a phone number in the note written on the door's permanent
// record, and a blank line on the contractor's document. Meanwhile the SAME
// invite sent from PoeTech's "People you know" (people-placement.js:127) DID
// pass a name — so two doors into one table disagreed, and the one he was
// standing in was the lossy one.
//
// And there was no roster. The tab rendered the invite form and nothing else:
// loadInvites() was already in the component's state, revokeInvite() existed
// in cloud.js and was called by NOTHING anywhere in the app. You could add a
// person and then never see them, never see whether they had signed in, and
// never take their access away from the surface that granted it.
//
// This file is the pure half: who is on a door, what they are called, how to
// reach them, and whether they have actually walked through yet.
// =============================================================================
import { formatPhone, isPhoneDoorEmail, phoneDoorDigits } from '../../lib/member-contact.js';
import { normalizePhone } from '../../lib/dispatch.js';
import { FACE_LABELS, CAPABILITY_LABELS, inviteGrantsNothing, wayOf } from './model.js';

/**
 * A name a person would answer to, or ''. Placing someone from the sign-ups
 * list saved their sign-in address here, which then counted as a name, so the
 * real one was never asked for (DR-2473). The database holds the same rule (0424).
 */
export function givenName(written, email = '') {
  const n = String(written || '').trim();
  if (!/\p{L}/u.test(n) || n.includes('@') || /\d{4}/.test(n)) return '';
  if (/\d/.test(n) && n.toLowerCase() === String(email || '').split('@')[0].trim().toLowerCase()) return '';
  return n;
}

/**
 * The name to show for an invited person. The name they were invited under
 * wins; failing that their number, formatted, because a formatted number is
 * at least recognizable; failing that the local part of a REAL email address
 * (never the synthetic phone-door one — that is an identifier, not a name).
 */
export function personName(invite = {}) {
  const typed = givenName(invite.display_name, invite.email);
  if (typed) return typed;
  const email = String(invite.email || '').trim().toLowerCase();
  const phone = normalizePhone(invite.invited_phone || (isPhoneDoorEmail(email) ? phoneDoorDigits(email) : ''));
  if (phone) return formatPhone(phone);
  if (email && !isPhoneDoorEmail(email)) return email.split('@')[0];
  return 'Someone (no name given)';
}

/**
 * How to reach them, as a person reads it. The synthetic
 * <digits>@phone.poetech.us login address is NOT a contact and is never shown
 * as one — it is rendered as the phone it stands for.
 */
export function personContact(invite = {}) {
  const email = String(invite.email || '').trim().toLowerCase();
  const phone = normalizePhone(invite.invited_phone || (isPhoneDoorEmail(email) ? phoneDoorDigits(email) : ''));
  if (phone) return { kind: 'phone', phone, label: formatPhone(phone) };
  if (email && !isPhoneDoorEmail(email)) return { kind: 'email', phone: '', label: email };
  return { kind: 'none', phone: '', label: '' };
}

/**
 * Everyone on one door.
 *
 * A row belongs to this door when it names this tenancy, or when it is
 * instance-wide (no tenancy, scope '*' — how a manager or a 1099 worker is
 * placed across every door by people-placement.js) or scoped to this door's
 * rental. Deduplicated by the way they sign in, because the same person
 * invited twice is one person.
 *
 * Returns { people, removed } — the active roster, and the ones whose access
 * was taken away, kept visible so a revoke is never silent.
 */
export function peopleOnDoor(invites = [], { instanceId = null, tenancyId = null, scopeRef = null, known = [] } = {}) {
  // One person is one row, however many ways they were invited (DR-2473): by the account they signed in with, or the one their
  // number or email opens.
  const account = (i, c) => {
    const mails = [realEmail(i.email), realEmail(i.other_email)].filter(Boolean);
    const cells = [c.phone, phoneDoorDigits(i.email), phoneDoorDigits(i.other_email)].map(ten).filter((n) => n.length === 10);
    return (
      known.find((k) => i.claimed_by && k.user_id === i.claimed_by) ||
      known.find((k) => mails.includes(String(k.email || '').toLowerCase()) || (k.phones || []).some((n) => cells.includes(ten(n))))
    );
  };
  const people = [];
  const removed = [];
  const seen = new Set();
  const rows = Array.isArray(invites) ? invites : [];
  for (const i of rows) {
    if (!i) continue;
    if (instanceId && i.instance_id && i.instance_id !== instanceId) continue;
    const mine = (tenancyId && i.tenancy_id === tenancyId)
      || (!i.tenancy_id && (i.scope_ref === '*' || (scopeRef && i.scope_ref === scopeRef)));
    if (!mine) continue;
    const contact = personContact(i);
    const acct = account(i, contact);
    const key = (acct && acct.user_id) || i.claimed_by || contact.phone || (contact.kind === 'email' ? contact.label : '') || String(i.id || '');
    if (!key) continue;
    const role = String(i.role_label || '');
    const person = {
      id: i.id || key,
      // Every invitation that puts this person here; taking access away takes them all (DR-2222).
      ids: [i.id || key],
      roleIds: [i.id || key],
      key,
      name: givenName(i.display_name, i.email) || (acct && acct.name) || personName(i),
      named: !!(givenName(i.display_name, i.email) || (acct && acct.name)),
      // Every way to reach them, beside the name.
      email: realEmail(i.other_email) || realEmail(i.email) || (acct && acct.email) || '',
      phones: [...new Set([contact.phone, phoneDoorDigits(i.email), phoneDoorDigits(i.other_email), ...((acct && acct.phones) || [])].map(ten).filter((n) => n.length === 10))],
      roleLabel: role,
      roleName: wayOf(role, i.capabilities || []) === 'on-call' ? 'On call' : FACE_LABELS[role] || role || 'Unknown role',
      contact,
      capabilities: Array.isArray(i.capabilities) ? i.capabilities : [],
      grants: (Array.isArray(i.capabilities) ? i.capabilities : []).map((c) => CAPABILITY_LABELS[c] || c),
      joined: !!i.claimed_at,
      joinedAt: i.claimed_at || null,
      // The account they signed in with (DR-1210): a camera given to them by
      // name lands on THEIR Cameras tab only through this id (0266 RLS reads
      // door_camera_access by person_user_id = auth.uid()).
      userId: i.claimed_by || null,
      invitedAt: i.created_at || null,
      everywhere: !i.tenancy_id,
      revoked: !!i.revoked,
    };
    if (person.revoked) { removed.push(person); continue; }
    if (seen.has(key)) { // an active duplicate is one person, holding what both give
      const one = people.find((p) => p.key === key);
      one.ids.push(person.id);
      one.phones = [...new Set([...one.phones, ...person.phones])];
      one.email = one.email || person.email;
      if (!one.named && person.named) Object.assign(one, { name: person.name, named: true });
      if (person.joined && !one.joined) Object.assign(one, { joined: true, joinedAt: person.joinedAt, userId: person.userId });
      one.everywhere = one.everywhere || person.everywhere;
      if (one.roleLabel === role) {
        one.roleIds.push(person.id);
        one.capabilities = [...new Set([...one.capabilities, ...person.capabilities])];
        one.grants = one.capabilities.map((c) => CAPABILITY_LABELS[c] || c);
      }
      continue;
    }
    seen.add(key);
    people.push(person);
  }
  const order = (p) => (p.joined ? 0 : 1);
  people.sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
  removed.sort((a, b) => a.name.localeCompare(b.name));
  return { people, removed: removed.filter((p) => !seen.has(p.key)) };
}

/** An address a person reads mail at, or ''. The sign-in address made from a phone number is not one. */
const realEmail = (e) => (e && !isPhoneDoorEmail(String(e)) ? String(e).trim().toLowerCase() : '');
const ten = (p) => String(p || '').replace(/\D/g, '').slice(-10);
/** People who already have an account and match what is typed, five at most; none once the one typed is one of theirs (DR-2473). */
export function placeable(known = [], name = '', { phone = '', email = '' } = {}) {
  const words = String(name).toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const typed = ten(phone).length === 10 ? ten(phone) : '';
  const mail = String(email).trim().toLowerCase();
  const holds = (k) => (typed && (k.phones || []).includes(typed)) || (mail && String(k.email || '').toLowerCase() === mail);
  if (known.some((k) => holds(k) && (!k.name || k.name === name) && (!k.email || mail) && (!(k.phones || []).length || typed))) return [];
  if (!words.length && !typed && !mail) return [];
  return known.filter((k) => holds(k) || (words.length && words.every((w) => `${k.name || ''} ${k.email || ''}`.toLowerCase().includes(w)))).slice(0, 5);
}

/** The pairs of accounts that look like this person, from the platform's look across all of them. */
export function twoOf(person, known = [], same = []) {
  const by = new Map(known.map((k) => [k.user_id, k]));
  const theirs = (k) => k && ((person.userId && k.user_id === person.userId) || (person.contact.kind === 'phone' ? (k.phones || []).includes(ten(person.contact.phone)) : !!k.email && k.email.toLowerCase() === person.contact.label));
  return same.filter((s) => !s.yours).map((s) => ({ one: by.get(s.one), two: by.get(s.two) })).filter((t) => t.one && t.two && (theirs(t.one) || theirs(t.two)));
}

/**
 * WHO SAID IT, BY NAME (DR-0871). Darrell, 2026-10-10: "we need to be able to
 * make sure every text is in the historical timeline... so we can tell what
 * has happened and who has been misled or misunderstood."
 *
 * tenant_messages stores sender_user_id (0055:274) and the history has always
 * carried the message — but it printed `from_role`, so a year of conversation
 * read "landlord · tenant · landlord" with no way to tell WHICH worker or
 * WHICH household member actually said a thing. An invite row holds both the
 * name and, once they sign in, their claimed_by user id, so the two can be
 * joined with no new column and no migration.
 *
 * Returns Map(userId -> name) over the people who have actually signed in.
 */
export function namesByUserId(invites = []) {
  const out = new Map();
  for (const i of (Array.isArray(invites) ? invites : [])) {
    if (!i || !i.claimed_by) continue;
    const n = personName(i);
    if (n && !n.startsWith('Someone (')) out.set(i.claimed_by, n);
  }
  return out;
}

/**
 * Why the invite button cannot be pressed yet — in words, so a greyed-out
 * control never sits there unexplained (that is what Darrell met: a dead
 * "WRITE THE INVITATION" with nothing saying what was missing).
 * Null when it is ready to press.
 */
export function whyNotReady({ name = '', identified = false, by = 'phone', door = true, role = null, caps = null, onCall = false } = {}) {
  if (!door) return 'Open one of your doors first — an invitation is to a particular place.';
  if (!String(name || '').trim()) return 'Add their name, so you and everyone after you know who this is.';
  if (!identified) {
    return by === 'phone'
      ? 'Enter their full cell number, including area code.'
      : 'Enter their email address.';
  }
  // DR-1594: a 1099 worker or manager with nothing checked signs in to an
  // empty app and is sent no work order he can open. Checked by default now;
  // unchecking every box is refused here, out loud.
  if (role && caps && !onCall && inviteGrantsNothing(role, caps)) {
    return 'Check at least one thing they may do. With nothing checked they would sign in and see no work orders.';
  }
  return null;
}
