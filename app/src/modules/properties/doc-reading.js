// =============================================================================
// doc-reading — the record that a paper was opened, and how far (DR-2275, 0360)
// =============================================================================
// Darrell, 2026-12-23: "Do we have it so that each one will be able to prove that
// they actually read it... they had the opportunity at least to read it, and that
// we can have that as a record every single time they do it?" / "All documents...".
//
// WHAT THE RECORD SAYS, AND WHAT IT CANNOT: that this paper, this exact version,
// was opened on this person's own login, when, how long it stood open, and that
// they reached its end. Nobody can record what a person understood, so no
// sentence here claims it.
// =============================================================================
import supabase from '../../lib/supabase.js';

export async function openedDocument(documentId, version, client = supabase) {
  try {
    const { data, error } = await client.rpc('property_document_opened', { p_doc: documentId, p_doc_version: version, p_device_at: new Date().toISOString() });
    return error ? { ok: false, reason: error.message || 'write-failed' } : { ok: true, id: data };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
}

export async function readSoFar(readId, { end = false, seconds = 0 } = {}, client = supabase) {
  try {
    const { error } = await client.rpc('property_document_read_so_far', { p_read: readId, p_end: end, p_seconds: Math.max(0, Math.round(seconds)) });
    return error ? { ok: false, reason: error.message || 'write-failed' } : { ok: true };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e) };
  }
}

export async function loadReads(documentIds = [], client = supabase) {
  const ids = [...new Set((documentIds || []).filter(Boolean))];
  if (!ids.length) return { ok: true, reads: [] };
  try {
    const { data, error } = await client.from('property_document_reads').select('*').in('document_id', ids).order('opened_at', { ascending: true });
    return error ? { ok: false, reads: [] } : { ok: true, reads: data || [] };
  } catch {
    return { ok: false, reads: [] };
  }
}

/** Within a few pixels of the bottom, or short enough to be seen whole. */
export const atEnd = (el) => Boolean(el) && el.scrollTop + el.clientHeight >= el.scrollHeight - 8;

export const howLong = (s) => {
  const n = Math.max(0, Math.round(Number(s) || 0));
  if (n < 60) return `${n} second${n === 1 ? '' : 's'}`;
  const m = Math.round(n / 60);
  return `${m} minute${m === 1 ? '' : 's'}`;
};
const stamp = (v) => (v ? new Date(v).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '');

/** One paper's readings by the tenant, in one line. `known` is false when they could not be read. */
export function readingLine(doc, reads = [], known = true) {
  if (!known) return 'Who opened it could not be shown just now';
  const theirs = reads.filter((r) => r.document_id === doc.id && r.reader_role === 'tenant');
  if (!theirs.length) return 'Not opened by the tenant yet';
  const end = theirs.find((r) => r.reached_end_at);
  const times = theirs.length === 1 ? 'once' : `${theirs.length} times`;
  return `Opened by the tenant ${times}, first ${stamp(theirs[0].opened_at)}${end ? `. Reached the end ${stamp(end.reached_end_at)}` : '. Has not reached the end'}`;
}

/** The whole record of one paper, as a page to keep, print or hand over. */
export function proofLines(doc, signatures = [], reads = []) {
  const out = ['RECORD OF THIS PAPER', '', `Paper: ${doc.title}`, `Filed: ${stamp(doc.uploaded_at)}`];
  if (doc.sign_requested_at) out.push(`Sent for signature: ${stamp(doc.sign_requested_at)}`);
  if (doc.content_hash) out.push(`Fingerprint of the exact version (SHA-256): ${doc.content_hash}`);
  out.push('', 'EVERY TIME IT WAS OPENED');
  const mine = reads.filter((r) => r.document_id === doc.id);
  if (!mine.length) out.push('No opening is on record.');
  for (const r of mine)
    out.push(
      `${stamp(r.opened_at)}, by the ${r.reader_role}, open ${howLong(r.seconds_open)}, ${r.reached_end_at ? `reached the end ${stamp(r.reached_end_at)}` : 'did not reach the end'}`
    );
  out.push('', 'SIGNATURES');
  const signed = signatures.filter((s) => s.document_id === doc.id);
  if (!signed.length) out.push('Not signed.');
  for (const s of signed)
    out.push(
      `${s.signature}, as ${s.signer_role}, ${stamp(s.signed_at)}`,
      `  Agreed: ${s.attestation}`,
      `  Agreed: ${s.consent}`,
      `  Version signed: ${s.doc_version}`
    );
  out.push(
    '',
    'This record shows that the paper was opened on that person\u2019s own login, how far it was taken, and what they agreed to. It cannot show what a person understood.'
  );
  return out;
}
