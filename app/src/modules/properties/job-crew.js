// =============================================================================
// job-crew — everyone on a job, and what each of them sees (DR-2293, 0367)
// =============================================================================
// Darrell, 2026-12-24: "thorough understanding of what's going on before they
// get there", "a second 1099 worker... for follow-up or to go help", and "take
// people out and not allow them to see certain things". The database holds every
// rule; this names the choices, builds the link and calls the functions.
// =============================================================================
import { sendSigned } from './sign-form.js';
import supabase from '../../lib/supabase.js';
import { CANONICAL_APP_ORIGIN } from '../../lib/app-share.js';
import { POE_PROPERTIES } from './config.js';
import { payeeKey } from '../../lib/categorize.js';

export const JOB_PARAM = 'job';
const isKey = (v) =>
  /^[0-9a-f]{64}$/.test(
    String(v ?? '')
      .trim()
      .toLowerCase()
  );

export const PARTS = Object.freeze([
  Object.freeze({
    id: 'looking',
    label: 'Only looking: can they do it, and for how much?',
    short: 'Asked to look',
    sees: { pictures: true, history: false, document: false },
  }),
  Object.freeze({ id: 'lead', label: 'Doing the job', short: 'Doing the job', sees: { pictures: true, history: true, document: true } }),
  Object.freeze({ id: 'helper', label: 'Extra hands', short: 'Extra hands', sees: { pictures: true, history: false, document: true } }),
  Object.freeze({ id: 'follow-up', label: 'Follow-up after the first visit', short: 'Follow-up', sees: { pictures: true, history: true, document: true } }),
]);
export const partOf = (id) => PARTS.find((p) => p.id === id) || PARTS[0];

/** The things that are turned on or off for one person on one job. */
export const SEES = Object.freeze([
  Object.freeze({ id: 'pictures', field: 'sees_pictures', label: 'Pictures and video of this job' }),
  Object.freeze({ id: 'history', field: 'sees_history', label: 'What was done at this home before' }),
  Object.freeze({ id: 'document', field: 'can_document', label: 'Add pictures and say it is fixed' }),
]);

/** What is good to know before anyone goes (0370, DR-2298). Every one is optional: work never waits on it. */
export const FACTS = Object.freeze([
  Object.freeze({ id: 'way_in', of: 'home', label: 'How to get in', hint: 'Which door, a lockbox, or who opens it', unknown: 'how to get in' }),
  Object.freeze({ id: 'parking', of: 'home', label: 'Where to park', hint: 'Driveway, street, which side', unknown: 'where to park' }),
  Object.freeze({
    id: 'water_off',
    of: 'home',
    label: 'Where the water shuts off',
    hint: 'Basement, crawl space, under a sink',
    unknown: 'where the water shuts off',
  }),
  Object.freeze({
    id: 'power_off',
    of: 'home',
    label: 'Where the electric panel is',
    hint: 'Garage, hallway, outside wall',
    unknown: 'where the electric panel is',
  }),
  Object.freeze({ id: 'gas_off', of: 'home', label: 'Where the gas shuts off', hint: 'At the meter, behind the stove', unknown: 'where the gas shuts off' }),
  Object.freeze({ id: 'watch_for', of: 'home', label: 'Be careful of', hint: 'A dog, a loose step, a low ceiling', unknown: 'anything to be careful of' }),
  Object.freeze({
    id: 'who_is_home',
    of: 'job',
    label: 'Will someone be home?',
    hint: 'Yes after 4, or go in without them',
    unknown: 'if someone will be home',
  }),
  Object.freeze({ id: 'best_time', of: 'job', label: 'Best time to come', hint: 'Mornings, not Sunday', unknown: 'the best time to come' }),
  Object.freeze({ id: 'bring', of: 'job', label: 'What to bring', hint: 'Parts, tools, a ladder', unknown: 'what to bring' }),
]);
const filled = (facts, f) => Boolean(String(facts?.[f.id] ?? '').trim());
export const knownFacts = (facts) => FACTS.filter((f) => filled(facts, f));
/** What nobody has written down. How to get in is left out for someone only asked to look. */
export const unknownFacts = (facts, { looking = false } = {}) => FACTS.filter((f) => !filled(facts, f) && !(looking && f.id === 'way_in'));

export function jobUrl(token) {
  return isKey(token) ? `${CANONICAL_APP_ORIGIN}${POE_PROPERTIES.scope}?${JOB_PARAM}=${String(token).trim().toLowerCase()}` : null;
}
export function readJobKey(search = '') {
  try {
    const v = new URLSearchParams(String(search || '')).get(JOB_PARAM);
    return isKey(v) ? v.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

/** The text that goes with the link. Never the tenant's name or number. */
export function crewText({ name = '', part = 'looking', title = '', token } = {}) {
  const first = String(name || '')
    .trim()
    .split(/\s+/)[0];
  const ask =
    part === 'looking'
      ? 'Can you look at this job and tell us if you can do it, how much, and when?'
      : 'Here is the job. Please look it over before you go. Tell us what you find, and we will tell the tenant.';
  return `Hi${first ? ` ${first}` : ''}, this is Poe Properties. ${ask}\n${title}\nPictures and details: ${jobUrl(token)}`;
}

/** What a crew member answered, in one line. */
export function answerLine(a) {
  if (!a) return '';
  return [a.can === false ? 'Cannot do it' : 'Can do it', a.price && `Price: ${a.price}`, a.when && `When: ${a.when}`, a.note].filter(Boolean).join('. ');
}

const no = (reason, error) => ({ ok: false, reason, error: error?.message || null });
async function call(client, fn, args) {
  try {
    const { data, error } = await client.rpc(fn, args);
    return error ? no('refused', error) : { ok: true, data };
  } catch (e) {
    return no('unexpected', e);
  }
}
export async function loadCrew(requestIds = [], client = supabase) {
  if (!requestIds.length) return { ok: true, crew: [] };
  try {
    const { data, error } = await client.from('work_order_crew').select('*').in('request_id', requestIds).order('added_at', { ascending: true });
    return error ? no('read-failed', error) : { ok: true, crew: data || [] };
  } catch (e) {
    return no('unexpected', e);
  }
}
export const addToJob = ({ requestId, name, phone = null, userId = null, part = 'looking', sees = partOf(part).sees }, client = supabase) =>
  call(client, 'add_to_job', {
    p_request: requestId,
    p_name: name,
    p_phone: phone,
    p_user: userId,
    p_part: part,
    p_pictures: !!sees.pictures,
    p_history: !!sees.history,
    p_document: !!sees.document,
  });
export const changeCrew = (id, { part = null, pictures = null, history = null, document = null, off = false } = {}, client = supabase) =>
  call(client, 'change_job_crew', { p_crew: id, p_part: part, p_pictures: pictures, p_history: history, p_document: document, p_off: off });
/** What we paid them for this job. The family writes it; the books take it by themselves (0372, DR-2303). */
export const payCrew = (id, amount, on, client = supabase) => call(client, 'pay_job_crew', { p_crew: id, p_amount: amount, p_on: on || null });
export const loadUnpostedPay = (client = supabase) => call(client, 'unposted_job_pay', {});
export const markPayPosted = (id, tx, client = supabase) => call(client, 'job_pay_posted', { p_crew: id, p_tx: tx });
/** The books entry: money out, on this home, in the name the 1099 total looks for. */
export function payToBookEntry(row = {}, { place = '', entitySlug = null } = {}) {
  return {
    id: `jobpay-${row.id}`,
    date: String(row.paid_on || '').slice(0, 10),
    description: `${row.name}: ${row.title}${place ? ` at ${place}` : ''}`,
    amount: -Math.abs(Number(row.paid_amount) || 0),
    type: 'expense',
    category: 'professional', // one of the books' own; any other word would be counted as "other"
    entityOverride: entitySlug,
    linkedToKind: row.rental_id ? 'rental' : null,
    linkedToId: row.rental_id || null,
    source: 'poe-properties',
    sourceRecordId: row.id,
  };
}
/** The same payment, already in the books from the bank: that much, out, in their name, within a week. Its id, or null. */
export function payAlreadyInBooks(transactions = [], row = {}) {
  const cents = Math.round((Number(row.paid_amount) || 0) * 100);
  const day = Date.parse(row.paid_on || '');
  const names = payeeKey(row.name)
    .split(' ')
    .filter((t) => t.length > 1);
  if (!cents || !Number.isFinite(day) || !names.length) return null;
  const hit = (transactions || []).find((t) => {
    if (!t || Math.round((Number(t.amount) || 0) * 100) !== -cents || Math.abs(Date.parse(t.date) - day) > 7 * 86400000) return false;
    const said = payeeKey(t.description || t.desc || '').split(' ');
    return names.every((x) => said.includes(x));
  });
  return hit?.id || null;
}
/** The dollars in what they said it would cost: "$90", "about 90 dollars". Two numbers is a question, not an answer. */
export function priceSaid(answer) {
  const found =
    String(answer?.price || '')
      .replace(/,/g, '')
      .match(/\d+(?:\.\d{1,2})?/g) || [];
  return found.length === 1 ? found[0] : '';
}

export const openJobLook = (token, client = supabase) => call(client, 'open_job_look', { p_token: token });
export const jobLookMedia = (token, doc, client = supabase) => call(client, 'job_look_media', { p_token: token, p_doc: doc });
export const answerJobLook = (token, a, client = supabase, words = '') =>
  call({ rpc: (name, args) => sendSigned(client, name, args, words) }, 'answer_job_look', { p_token: token, p_can: a.can !== false, p_price: a.price || '', p_when: a.when || '', p_note: a.note || '' });

export const readJobFacts = (requestId, client = supabase) => call(client, 'read_job_facts', { p_request: requestId });
export const saveJobFacts = (requestId, facts, client = supabase) => call(client, 'save_job_facts', { p_request: requestId, p_facts: facts });

/** Tell the tenant, once we know: taken care of, and by when (0368). */
export const tellTenant = (requestId, body, expected, client = supabase) =>
  call(client, 'tell_tenant', { p_request: requestId, p_body: body || '', p_expected: expected || null });

/** The pictures and video on one job, for a worker who is signed in. */
export async function loadJobPictures(requestId, client = supabase) {
  try {
    const { data, error } = await client
      .from('request_documentation')
      .select('id, note, image_data, has_video, created_at')
      .eq('request_id', requestId)
      .order('created_at', { ascending: true });
    return error ? no('read-failed', error) : { ok: true, pictures: (data || []).filter((d) => d.image_data || d.has_video) };
  } catch (e) {
    return no('unexpected', e);
  }
}
