// =============================================================================
// tenant-form — the questions, the link, and where each home stands
// =============================================================================
// Darrell, 2026-12-23: "send our tenants, the current tenants, the form to fill
// out... and they can have access and log into the system... It should be
// self-explanatory and obvious."
//
// Pure. The keys below are the ones clean_tenant_details() keeps (0358); a key
// it does not know is dropped there, so a test holds the two lists equal.
// Nothing here asks for a Social Security number, a license or a bank account.
// =============================================================================
import { isRentedDoor } from '../../lib/door-occupancy.js';
import { CANONICAL_APP_ORIGIN } from '../../lib/app-share.js';
import { POE_PROPERTIES } from './config.js';
import { homeName, isOwnHome } from './homes.js';
import { applyUrl } from './apply-link.js';

export const HOME_PARAM = 'home';
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The link a landlord texts: this home's form, and nothing else in it. */
export function tenantFormUrl(rentalId) {
  const base = `${CANONICAL_APP_ORIGIN}${POE_PROPERTIES.scope}`;
  return ID.test(String(rentalId || '')) ? `${base}?${HOME_PARAM}=${String(rentalId).toLowerCase()}` : base;
}

/** The home a link names, or null for anything that is not a well-formed id. */
export function readHomeTarget(search = '') {
  try {
    const id = new URLSearchParams(String(search || '')).get(HOME_PARAM);
    return ID.test(id || '') ? id.toLowerCase() : null;
  } catch {
    return null;
  }
}

export const DETAIL_SECTIONS = Object.freeze([
  {
    title: 'Your home',
    fields: [
      { key: 'movedIn', label: 'When did you move in?', type: 'date' },
      { key: 'rentAmount', label: 'What do you pay each month?', type: 'text', inputMode: 'decimal', placeholder: '$' },
      { key: 'rentDueDay', label: 'What day is it due?', type: 'text', placeholder: 'The 1st' },
      {
        key: 'howYouPay',
        label: 'How do you usually pay?',
        type: 'select',
        options: ['Cash', 'Check', 'Money order', 'Cash App', 'Zelle', 'Venmo', 'Bank transfer', 'Housing assistance', 'Another way'],
      },
      { key: 'household', label: 'Who lives there with you?', type: 'textarea', placeholder: 'Names, and children’s ages' },
    ],
  },
  {
    title: 'If there is an emergency',
    fields: [
      { key: 'emergencyName', label: 'Who should we call?', type: 'text' },
      { key: 'emergencyPhone', label: 'Their phone', type: 'tel' },
      { key: 'emergencyRelation', label: 'Who are they to you?', type: 'text', placeholder: 'Mother, friend' },
    ],
  },
  {
    title: 'Good to know',
    fields: [
      { key: 'vehicles', label: 'Cars you park there', type: 'text', placeholder: 'Color, make, plate' },
      { key: 'pets', label: 'Pets', type: 'text' },
      { key: 'renterInsurance', label: 'Renter’s insurance', type: 'select', options: ['Yes', 'No', 'Not sure'] },
      { key: 'needsFixing', label: 'Is anything broken or not working?', type: 'textarea' },
      { key: 'anythingElse', label: 'Anything else we should know?', type: 'textarea' },
    ],
  },
]);
export const DETAIL_FIELDS = Object.freeze(DETAIL_SECTIONS.flatMap((s) => s.fields));

/** Every way to reach a tenant besides their own cell and email, kept by an owner (DR-2497). The last four are the tenant's own answers. */
export const CONTACT_FIELDS = Object.freeze([
  { key: 'otherPhone', label: 'Another phone', type: 'tel' },
  { key: 'otherEmail', label: 'Another email', type: 'email' },
  { key: 'mailingAddress', label: 'Mailing address, if it is not this home', type: 'text' },
  { key: 'emergencyName', label: 'Emergency contact', type: 'text' },
  { key: 'emergencyPhone', label: 'Emergency phone', type: 'tel' },
  { key: 'emergencyRelation', label: 'Who they are to them', type: 'text' },
  { key: 'household', label: 'Who lives there', type: 'textarea' },
]);

/** Only the questions we ask, trimmed, empty ones left out. */
export function detailsFrom(values = {}) {
  const out = {};
  for (const f of DETAIL_FIELDS) {
    const v = String(values[f.key] ?? '').trim();
    if (v) out[f.key] = v.slice(0, 400);
  }
  return out;
}

/**
 * A correction to a record already on file: every question answered, and one
 * emptied is sent empty, so an answer can be taken away as well as changed.
 */
export function correctionsFrom(values = {}) {
  const out = {};
  for (const f of [...DETAIL_FIELDS, ...CONTACT_FIELDS]) if (f.key in (values || {})) out[f.key] = String(values[f.key] ?? '').trim().slice(0, 400);
  return out;
}

const YEAR = 365 * 86400000;
const WHO = { tenant: 'the tenant', landlord: 'you', manager: 'your manager', record: 'what was already on file' };
const FROM = { ...WHO, landlord: 'an owner', manager: 'a manager' };
const monthOf = (at) => new Date(at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
/**
 * When a tenant's record was last looked at. Nobody starts over each year
 * (Darrell, 2026-12-24): after a year it is looked at again, and "nothing
 * changed" is one press.
 */
export function lastChecked(row = {}, now = Date.now()) {
  const at = Date.parse(row.checkedAt || '');
  if (row.stands !== 'filled' || !Number.isFinite(at)) return { due: false, line: '' };
  const due = now - at > YEAR;
  const by = WHO[row.checkedBy] ? ` by ${WHO[row.checkedBy]}` : '';
  return { due, line: `Last checked ${monthOf(at)}${by}.${due ? ' It has been a year. Ask them what has changed.' : ''}` };
}

const LABELS = Object.fromEntries([['name', 'Name'], ['cell', 'Cell phone'], ['email', 'Email'], ...[...CONTACT_FIELDS, ...DETAIL_FIELDS].map((f) => [f.key, f.label])]);
/** One line for each time the record was changed or looked at, in the words the form asks. */
export function changeLines(changes = []) {
  const label = (k) => (LABELS[k] || k).replace(/\?$/, '');
  return (changes || []).map((c) => ({
    id: c.id,
    at: c.at,
    by: [WHO[c.by_role] || c.by_role, c.by_name].filter(Boolean).join(', '),
    lines: Object.entries(c.changes || {}).map(([k, v]) =>
      v?.was && v?.now ? `${label(k)}: ${v.now} (was ${v.was})` : v?.now ? `${label(k)}: ${v.now}` : `${label(k)}: taken away (was ${v?.was})`
    ),
  }));
}

/**
 * Every value each thing has had, first to latest, with its day and who wrote it (0440).
 * [{ key, label, values: [{ value, at, by }] }], oldest value first; '' is a value that was taken away.
 */
export function fieldStories(changes = []) {
  const by = {};
  for (const c of [...(changes || [])].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)))
    for (const [k, v] of Object.entries(c.changes || {})) {
      const had = (by[k] ||= []);
      if (!had.length && v?.was) had.push({ value: v.was, at: null, by: '' });
      if (!had.length || had[had.length - 1].value !== (v?.now || '')) had.push({ value: v?.now || '', at: c.at, by: [FROM[c.by_role] || c.by_role, c.by_name].filter(Boolean).join(', ') });
    }
  return Object.keys(LABELS)
    .filter((k) => by[k])
    .map((k) => ({ key: k, label: LABELS[k].replace(/\?$/, ''), values: by[k] }));
}

/** Asking a tenant we know to look at what we have, once a year. */
export function checkAgainText({ name = '', place = '', rentalId } = {}) {
  const first = String(name || '').trim().split(/\s+/)[0];
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. Please take a minute to check that what we have for ${place || 'your home'} is still right. Nothing to fill out again: change only what is different. ${tenantFormUrl(rentalId)}`;
}

/** What still stops Send, in the order the page asks, in words. Empty = ready. */
export function whatIsMissing({ first, last, phone, pin, signedIn } = {}) {
  const need = [];
  if (!String(first || '').trim()) need.push('your first name');
  if (!String(last || '').trim()) need.push('your last name');
  if (
    String(phone || '')
      .replace(/\D/g, '')
      .replace(/^1(?=\d{10}$)/, '').length !== 10
  )
    need.push('your 10-digit cell number');
  if (!signedIn && !/^\d{6}$/.test(String(pin || ''))) need.push('a 6-digit PIN');
  return need;
}

/** The words that travel with the link. */
export function tenantFormText({ name = '', place = '', rentalId, known = false } = {}) {
  const first = String(name || '')
    .trim()
    .split(/\s+/)[0];
  if (known) {
    return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. We already have most of your information for ${place || 'your home'}. Open this link, add your name, cell number and a PIN, and press Send. Then check what we have and correct anything that changed. You will also be able to message us, report anything broken, and see your rent: ${tenantFormUrl(rentalId)}`;
  }
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. Please fill in this short form for ${place || 'your home'}. When you press Send you will have your own login to message us, report anything broken, and see your rent: ${tenantFormUrl(rentalId)}`;
}

export const STANDS = Object.freeze({
  waiting: 'Sent in. Waiting for your yes',
  filled: 'Filled in',
  joined: 'Signed in, form not filled in',
  sent: 'Sent, not filled in yet',
  'not-sent': 'Not sent yet',
});
const ORDER = ['waiting', 'not-sent', 'sent', 'joined', 'filled'];

/**
 * Every home the family rents out, and where its tenant's form stands. A home
 * with nobody in it is left out: an applicant is what that one needs.
 */
export function homesBoard({ rentals = [], doors = [], invites = [], requests = [], details = [] } = {}) {
  const rows = [];
  for (const rental of rentals || []) {
    if (!rental?.id || isOwnHome(rental)) continue;
    const mine = (doors || []).filter(
      (d) =>
        d.rental_ref &&
        (d.rental_ref === rental.slug || d.rental_ref === rental.id) &&
        (!d.instance_id || !rental.instance_id || d.instance_id === rental.instance_id)
    );
    const door = mine.find((d) => d.status === 'active') || mine.find((d) => d.status === 'pending') || null;
    const request = (requests || []).find((q) => q.rental_id === rental.id && (q.status === 'pending' || q.status === 'more-info')) || null;
    const invite = door ? (invites || []).find((i) => i.tenancy_id === door.id && i.role_label === 'tenant' && !i.revoked) || null : null;
    const answers = door ? (details || []).find((d) => d.tenancy_id === door.id) || null : null;
    const name = String(door?.tenant_name || rental.tenant_name || invite?.display_name || '').trim();
    const lived = isRentedDoor(rental, door) || (Boolean(name) && !rental.listed_at);
    if (!lived && !request && !invite) continue;
    const stands = request
      ? 'waiting'
      : answers && Object.keys(answers.details || {}).length
        ? 'filled'
        : invite?.claimed_at
          ? 'joined'
          : invite
            ? 'sent'
            : 'not-sent';
    rows.push({
      id: rental.id,
      rental,
      door,
      invite,
      request,
      answers: answers?.details || {},
      filledBy: answers?.filled_role || null,
      checkedAt: answers?.checked_at || answers?.updated_at || null,
      checkedBy: answers?.checked_role || answers?.filled_role || null,
      name,
      phone: String(door?.tenant_phone || invite?.invited_phone || '').trim(),
      place: homeName(rental, door?.property_label || 'This home'),
      livesHere: isRentedDoor(rental) && !(Date.parse(door?.lease_start || '') > Date.now()),
      stands,
    });
  }
  return rows.sort((a, b) => ORDER.indexOf(a.stands) - ORDER.indexOf(b.stands) || a.place.localeCompare(b.place));
}

/** The homes on offer, for the application rather than the tenant's form. */
export function openHomes(rentals = []) {
  return (rentals || [])
    .filter((r) => r?.id && r.listed_at && !isOwnHome(r))
    .map((r) => ({ id: r.id, place: homeName(r, 'This home') }));
}

export function applicationText({ place = '', rentalId } = {}) {
  return `This is Poe Properties. Here is the application for ${place || 'our home'}. Fill it in on your phone and press Send. No account needed: ${applyUrl(rentalId)}`;
}

export function boardStatement(rows = []) {
  if (!rows.length) return 'No home with a tenant is on file yet.';
  const n = (k) => rows.filter((r) => r.stands === k).length;
  const parts = [`${n('filled')} of ${rows.length} filled in`];
  if (n('waiting')) parts.push(`${n('waiting')} waiting for your yes`);
  if (n('not-sent')) parts.push(`${n('not-sent')} not sent yet`);
  return `${parts.join('. ')}.`;
}
