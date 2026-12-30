// =============================================================================
// house-lease — our own lease and our usual terms, kept and used (DR-2305, 0371)
// =============================================================================
// Darrell, 2026-08-28: "preloaded with the default contract we will use unless
// we update it"; 2026-12-24: "a place for us to actually add all the things...
// so we can edit whatever". The papers table keeps every version; the newest one
// is in force. The places the app fills in are shown in words, in brackets, and
// turned back into what the app reads when they are saved.
// =============================================================================
import supabase from '../../lib/supabase.js';
import { DEFAULT_LEASE, MERGE_FIELDS } from './lease-template.js';
import { REQUIREMENT_TYPES } from './jurisdictions.js';

export const FILLED_IN = Object.freeze({
  landlord: 'Landlord’s name',
  tenant: 'Tenant’s full name',
  property: 'Address',
  occupants: 'Who will live there',
  leaseStart: 'First day of the lease',
  leaseEnd: 'Last day of the lease',
  rent: 'Monthly rent',
  rentDueDay: 'Day rent is due',
  lateFee: 'Late fee',
  deposit: 'Security deposit',
  guestDays: 'Days a guest may stay',
  tenantUtilities: 'Utilities the tenant pays',
  landlordUtilities: 'Utilities we pay',
  pets: 'Our pet rules',
  rentersInsurance: 'Renter’s insurance',
});
/** The usual terms he can change once, for every lease after. */
export const USUAL_TERMS = Object.freeze([
  Object.freeze({ id: 'lateFee', label: 'Late fee', hint: '10%' }),
  Object.freeze({ id: 'rentersInsurance', label: 'Renter’s insurance', hint: 'Required, or Not required' }),
  Object.freeze({ id: 'rentDueDay', label: 'Day rent is due', hint: 'first' }),
  Object.freeze({ id: 'guestDays', label: 'Days a guest may stay', hint: '14' }),
  Object.freeze({ id: 'tenantUtilities', label: 'Utilities the tenant pays', hint: 'all of them' }),
  Object.freeze({ id: 'landlordUtilities', label: 'Utilities we pay', hint: 'none' }),
]);

const WORDS = new Map([...MERGE_FIELDS.map((k) => [k, FILLED_IN[k] || k]), ...REQUIREMENT_TYPES.map((t) => [`legal:${t.id}`, `The law: ${t.label}`])]);
const BACK = new Map([...WORDS].map(([k, w]) => [w.toLowerCase(), k]));

export const toWords = (clause = '') => String(clause).replace(/\{\{\s*([\w:-]+)\s*\}\}/g, (m, k) => (WORDS.has(k) ? `[${WORDS.get(k)}]` : m));
export const fromWords = (clause = '') =>
  String(clause).replace(/\[([^\]]+)\]/g, (m, w) => (BACK.has(w.trim().toLowerCase()) ? `{{${BACK.get(w.trim().toLowerCase())}}}` : m));

/** A section as one box of writing: a blank line between paragraphs. */
export const sectionText = (section) => section.clauses.map(toWords).join('\n\n');
export const sectionFrom = (heading, writing) => ({
  heading: String(heading).trim(),
  clauses: String(writing)
    .split(/\n\s*\n/)
    .map((c) => fromWords(c.trim()))
    .filter(Boolean),
});

const has = (sections, token) => sections.some((s) => s.clauses.some((c) => c.includes(`{{${token}}}`)));
/** What an edit took out that a lease needs. Said before it is saved; never a refusal. */
export function takenOut(sections = []) {
  const need = [
    'landlord',
    'tenant',
    'property',
    'leaseStart',
    'leaseEnd',
    'rent',
    'deposit',
    'legal:deposit-return-days',
    'legal:late-rent-cure-days',
    'legal:lease-disclosures',
  ];
  return need.filter((k) => !has(sections, k)).map((k) => WORDS.get(k) || k);
}

const no = (reason, error) => ({ ok: false, reason, error: error?.message || (error ? String(error) : null) });

/** The lease in force: { body, terms, at } or nothing saved yet. A failed read says so. */
export async function loadHouseLease(instanceId, client = supabase) {
  if (!instanceId) return no('no-business');
  try {
    const { data, error } = await client
      .from('property_documents')
      .select('id, storage_path, uploaded_at')
      .eq('instance_id', instanceId)
      .eq('kind', 'house-lease')
      .is('archived_at', null)
      .order('uploaded_at', { ascending: false })
      .limit(1);
    if (error) return no('read-failed', error);
    if (!data?.length) return { ok: true, lease: null };
    const kept = JSON.parse(data[0].storage_path);
    return { ok: true, lease: { body: Array.isArray(kept.body) ? kept.body : [], terms: kept.terms || {}, at: data[0].uploaded_at } };
  } catch (e) {
    return no('unexpected', e);
  }
}

export async function saveHouseLease({ instanceId, body = null, terms = {} }, client = supabase) {
  if (!instanceId) return no('no-business');
  try {
    const { data: who } = await client.auth.getUser();
    const { error } = await client.from('property_documents').insert({
      instance_id: instanceId,
      kind: 'house-lease',
      title: 'Our lease and our usual terms',
      storage_path: JSON.stringify({ body, terms }),
      mime_type: 'application/json',
      uploaded_by: who?.user?.id || null,
    });
    return error ? no('save-failed', error) : { ok: true };
  } catch (e) {
    return no('unexpected', e);
  }
}

export const standardLease = () => DEFAULT_LEASE;
