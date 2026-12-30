// =============================================================================
// past-applications — the history kept in the old form, read into this one
// =============================================================================
// Darrell, 2026-12-23: "We have everybody's application who's ever applied...
// we wanted our own form we already created... just the historical data".
//
// Pure. A file of old answers becomes rows for import_past_applications (0359).
// Every answer is kept: one this app also asks goes under that question, and
// any other under the words it was asked in. A Social Security number, a
// license or a bank account is dropped here, before anything leaves the phone.
// =============================================================================
import { parseCsv } from '../../lib/csv.js';
import { unzipEntries } from '../../lib/tv-time-import-zip.js';
import { isPast } from './applications.js';

const words = (h) =>
  String(h || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** The old form's questions that this app also asks. First match wins. */
const SAME_QUESTION = [
  [/^first name/, 'applicant.firstName'],
  [/^last name/, 'applicant.lastName'],
  [/^birth date/, 'applicant.birthDate'],
  [/^(cell )?phone( number)?$/, 'applicant.cellPhone'],
  [/^e ?mail/, 'applicant.email'],
  [/^current address/, 'currentAddress.street'],
  [/^current landlord name/, 'currentAddress.landlordName'],
  [/^current landlord phone/, 'currentAddress.landlordPhone'],
  [/^current monthly rent/, 'currentAddress.monthlyRent'],
  [/^reason for leaving/, 'currentAddress.reasonForLeaving'],
  [/^pets/, 'pets.describe'],
  [/^occupation/, 'income.occupation'],
  [/^employer/, 'income.employer'],
  [/^monthly salary/, 'income.monthlySalary'],
  [/^supervisor name/, 'income.supervisorName'],
  [/^employment start date/, 'income.startDate'],
  [/^employment end date/, 'income.endDate'],
  [/^other income description/, 'income.otherIncomeDescription'],
  [/^other monthly income/, 'income.otherIncomeMonthly'],
  [/^emergency contact/, 'emergency.name'],
  [/personal references/, 'references.name'],
  [/filed for bankruptcy/, 'background.bankruptcy'],
  [/refused to pay rent/, 'background.refusedRent'],
  [/other information you believe/, 'other.anythingElse'],
];
/** Said on the window when past applications come in, so the tenants' list reads again. */
export const APPLICATIONS_CHANGED = 'poe-applications-changed';
const NEVER_KEPT = /social security (number|no|#)|\bssn\b|driver s? ?license|licen[sc]e number|bank account|routing number/;
const HOME_ASKED = /address of the home|which (home|unit|property)|home you would like/;
const WHEN_SENT = /^timestamp|^submitted (at|on)|^submission date/;
const WHO_LIVES = /names and birth dates|who will reside|occupants/;

const two = (n) => String(n).padStart(2, '0');

/**
 * "2023/03/05 4:33:20 PM CST" or "3/5/2023 16:33:20", as the moment it was. The
 * clock is Champaign's unless the file names another; the browser's own reading
 * of such words differs from phone to phone, so it is not asked.
 */
export function sentAt(text) {
  const m = String(text || '').match(
    /(\d{1,4})[/-](\d{1,2})[/-](\d{1,4})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?)?\s*(CDT|CST|EDT|EST|MDT|MST|PDT|PST|GMT[+-]\d{1,2}|UTC|GMT)?/i
  );
  if (!m) return null;
  const [y, mo, d] = m[1].length === 4 ? [m[1], m[2], m[3]] : [m[3], m[1], m[2]];
  if (String(y).length !== 4 || Number(mo) > 12 || Number(d) > 31) return null;
  let h = Number(m[4] || 12);
  if (/pm/i.test(m[7] || '') && h < 12) h += 12;
  if (/am/i.test(m[7] || '') && h === 12) h = 0;
  const wall = `${y}-${two(mo)}-${two(d)}T${two(h)}:${m[5] || '00'}:${m[6] || '00'}`;
  const zone = String(m[8] || 'CST').toUpperCase();
  const named = { UTC: 0, GMT: 0, EDT: -4, EST: -5, CDT: -5, CST: -6, MDT: -6, MST: -7, PDT: -7, PST: -8 };
  const off = zone in named ? named[zone] : Number(zone.replace('GMT', ''));
  return { wall, iso: `${wall}${off < 0 ? '-' : '+'}${two(Math.abs(off))}:00` };
}

/** "805 N. Prospect Apt. 4/Champaign" -> { number: "805", street: "prospect", unit: "4" } */
function placeParts(text) {
  const t = words(text);
  const number = (t.match(/\b\d{2,6}\b/) || [])[0] || '';
  const after = number ? t.slice(t.indexOf(number) + number.length).trim() : '';
  const street = after.split(' ').find((w) => w.length > 2 && !/^(north|south|east|west|apt|unit)$/.test(w) && !/^\d+$/.test(w)) || '';
  const unit = (t.match(/\b(?:apt|apartment|unit|room)\s+([a-z0-9]+)\b/) || [])[1] || '';
  return { number, street, unit };
}

/** The home on file that the old answer names, or null when it could be two. */
export function homeNamed(text, rentals = []) {
  const want = placeParts(text);
  if (!want.number || !want.street) return null;
  const same = (rentals || []).filter((r) => {
    const has = placeParts(r.address || r.display_name || '');
    return has.number === want.number && (has.street === want.street || words(r.address).split(' ').includes(want.street));
  });
  const unitOf = (r) =>
    words(r.unit).replace(/^(apt|apartment|unit|room) /, '') || placeParts(`${r.address || ''}`).unit || placeParts(`${r.display_name || ''}`).unit;
  const exact = want.unit ? same.filter((r) => unitOf(r) === want.unit) : same;
  return exact.length === 1 ? exact[0] : null;
}

/** Somebody who used the old link in the last weeks is waiting to hear; they are not history (DR-2566). */
export const FRESH_DAYS = 45;
export const isFresh = (iso, now = Date.now()) => {
  const t = Date.parse(iso || '');
  return Number.isFinite(t) && now - t < FRESH_DAYS * 86400000;
};

/** The old answers as rows to file, or why the file cannot be read. */
export function readPastApplications(text, rentals = []) {
  const { headers = [], rows = [] } = parseCsv(text);
  const find = (re) => headers.find((h) => re.test(words(h)));
  if (!find(/^first name/) && !find(/^last name/) && !find(/^(full |applicant )?name$/)) {
    return { ok: false, reason: 'That file has no name column, so it is not the list of applications. Pick the file the form gave you.', rows: [] };
  }
  const stamp = find(WHEN_SENT);
  const asked = find(HOME_ASKED);
  const dropped = headers.filter((h) => NEVER_KEPT.test(words(h)));
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    const answers = {};
    for (const h of headers) {
      const v = String(row[h] ?? '').trim();
      if (!v || h === stamp || dropped.includes(h)) continue;
      const to = SAME_QUESTION.find(([re]) => re.test(words(h)))?.[1];
      if (!to || answers[to]) answers[h.trim()] = v;
      else answers[to] = to.startsWith('background.') ? v.toLowerCase() : v;
    }
    const whole = String(row[find(/^(full |applicant )?name$/)] ?? '').trim();
    const name = `${answers['applicant.firstName'] || ''} ${answers['applicant.lastName'] || ''}`.replace(/\s+/g, ' ').trim() || whole;
    if (!name) continue;
    const phone = answers['applicant.cellPhone'] || '';
    const at = sentAt(row[stamp]);
    const key = [at?.wall || 'no-date', name.toLowerCase(), phone.replace(/\D/g, '')].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    const home = asked ? homeNamed(row[asked], rentals) : null;
    out.push({ key, name, phone, email: answers['applicant.email'] || '', sent_at: at?.iso || '', rental_id: home?.id || '', fresh: isFresh(at?.iso), answers });
  }
  if (!out.length) return { ok: false, reason: 'That file has the questions and no answers in it.', rows: [] };
  return { ok: true, rows: out, dropped, placed: out.filter((r) => r.rental_id).length };
}

/** The words in a picked file: a .csv, or the .zip a form hands over with one inside. */
export async function textOfFile(file) {
  const bytes = await file.arrayBuffer();
  const head = new Uint8Array(bytes.slice(0, 2));
  if (head[0] !== 0x50 || head[1] !== 0x4b) return new TextDecoder('utf-8').decode(bytes);
  const inside = Object.values(await unzipEntries(bytes, (name) => /\.csv$/i.test(name)));
  return inside[0] || '';
}

const digits = (p) =>
  String(p || '')
    .replace(/\D/g, '')
    .slice(-10);
const plain = (n) => words(n);

/**
 * The past applications that may belong to the person in a home: theirs by
 * phone or name first (`theirs`), then whoever applied for that home, newest
 * first. A guess is offered, never filed.
 */
export function applicationsFor(row = {}, applications = []) {
  const of = (a) => {
    const here = Boolean(a.rental_id && a.rental_id === row.id);
    const theirs =
      (digits(row.phone).length === 10 && digits(a.applicant_phone) === digits(row.phone)) ||
      (plain(row.name) && plain(a.applicant_name) === plain(row.name)) ||
      // A tenant on file by first name alone, and the application was for this very home.
      (here && plain(row.name) && !plain(row.name).includes(' ') && plain(a.applicant_name).split(' ')[0] === plain(row.name));
    return { app: a, theirs: Boolean(theirs), here };
  };
  return (applications || [])
    .filter((a) => a?.id && a.applicant_name)
    .map(of)
    .sort((a, b) => Number(b.theirs) - Number(a.theirs) || Number(b.here) - Number(a.here) || String(b.app.created_at).localeCompare(String(a.app.created_at)));
}

/** True when a tenant is on file by first name alone and this application has the whole name. */
export function finishesName(name = '', app = {}) {
  const have = plain(name);
  const full = plain(app.applicant_name);
  return Boolean(have && !have.includes(' ') && full.includes(' ') && full.split(' ')[0] === have);
}

/** What an application already tells us that the tenant form would ask. */
export function detailsFromApplication(app = {}) {
  const a = app.answers || {};
  const lives = Object.keys(a).find((k) => WHO_LIVES.test(words(k)) && !k.startsWith('occupants.'));
  const contact = String(a['emergency.name'] || '');
  const phone = a['emergency.phone'] || (contact.match(/\+?1?[\s.(-]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}/) || [''])[0].trim();
  const out = {
    household: a[lives] || [a['occupants.adults'], a['occupants.minors']].filter(Boolean).join('; '),
    pets: a['pets.describe'] || (a['pets.hasPets'] === 'no' ? 'No' : ''),
    emergencyName: contact
      .replace(phone, '')
      .replace(/[\s,/-]+$/, '')
      .trim(),
    emergencyPhone: phone,
    emergencyRelation: a['emergency.relationship'] || '',
    vehicles: [a['vehicles.year'], a['vehicles.makeModel'], a['vehicles.license']].filter(Boolean).join(' '),
  };
  // What the record keeps is trimmed, so a blank is not something to add.
  return Object.fromEntries(
    Object.entries(out)
      .map(([k, v]) => [k, String(v).trim()])
      .filter(([, v]) => v)
  );
}

/** Marked as moving in, on a home they have rented all along (their application came from the old form). */
const stillMovingIn = (row, app) => Boolean(row.livesHere && row.door?.status === 'pending' && isPast(app));

/**
 * Every home whose tenant's own application is already here and still has
 * something to add: [{ row, app, adds }]. Only a match by phone, by full name,
 * or by first name for this same home. Two different people with one name are
 * left for the landlord to choose (DR-2272).
 */
export function fillPlan(rows = [], applications = []) {
  const plan = [];
  for (const row of rows || []) {
    if (!row?.id || row.request) continue;
    const theirs = applicationsFor(row, applications).filter((l) => l.theirs);
    if (!theirs.length) continue;
    const byPhone = theirs.filter((l) => digits(row.phone).length === 10 && digits(l.app.applicant_phone) === digits(row.phone));
    const phones = new Set(theirs.map((l) => digits(l.app.applicant_phone)).filter(Boolean));
    if (!byPhone.length && phones.size > 1) continue;
    const app = (byPhone[0] || theirs[0]).app;
    const has = detailsFromApplication(app);
    const adds = Object.keys(has).filter((k) => !row.answers?.[k]).length + Number(!row.phone && Boolean(app.applicant_phone)) + Number(finishesName(row.name, app)) + Number(stillMovingIn(row, app));
    if (adds) plan.push({ row, app, adds });
  }
  return plan;
}
