// A yes on a form is a signature, and says so (DR-2318, 0379).
//
// Read 2026-12-24. An electronic signature is a "symbol, or process" a person
// adopts "with intent to sign" (15 USC 7006(5); 815 ILCS 333/2), so the box says
// what checking it means. The signer can keep and print it (815 ILCS 333/8), may
// have paper instead (15 USC 7001(c)), and it is not kept out of evidence for
// being electronic (815 ILCS 333/13). A notice of default or eviction is NOT one
// of these: 15 USC 7003(b)(2)(B) leaves those to the law's own ways of serving them.
import supabase from '../../lib/supabase.js';

/** Everything the signer is shown, and exactly what is stored with the signature. */
export function signingWords(what, name = '', act = 'Checking this box and pressing Send') {
  const who = String(name || '')
    .trim()
    .replace(/\s+/g, ' ');
  return {
    yes: `I${who ? `, ${who},` : ''} sign ${what}. ${act} is my electronic signature, and it counts the same as my name signed by hand. What I wrote is true as far as I know, and where I said yes, I agree to it.`,
    more: 'We keep an exact copy with your name, the day and the time. Either of us can show it later, in court if it ever came to that. You sign only for yourself. You can save a copy when it is sent. If you would rather do this on paper, or want a paper copy, call us. It is free.',
  };
}
export const storedWords = (w) => `${w.yes} ${w.more}`;

const missing = (error) => /could not find the function|does not exist|schema cache/i.test(error?.message || '');
/** The form and its signature in one step. A database without 0379 yet still takes the form, and no signature is claimed. */
export async function sendSigned(client, name, args, words) {
  if (!words) return client.rpc(name, args);
  const r = await client.rpc(`${name}_signed`, { ...args, p_words: words, p_device: new Date().toISOString() });
  return missing(r.error) ? client.rpc(name, args) : r;
}

export async function loadFormSignatures(subjectId, client = supabase) {
  try {
    const { data, error } = await client.from('form_signatures').select('*').eq('subject_id', subjectId).order('signed_at', { ascending: true });
    return error
      ? { ok: false, reason: missing(error) || /relation/.test(error.message) ? 'the database is still being updated for this' : error.message }
      : { ok: true, signatures: data || [] };
  } catch (e) {
    return { ok: false, reason: e?.message || 'the server could not be reached' };
  }
}

const FORM = {
  application: 'Rental application',
  'application-more': 'Added to the application',
  'tenant-form': 'Tenant form',
  'home-details': 'Home details, checked or changed',
  'job-answer': 'Answer about a job',
};
const time = (iso) => (iso ? new Date(iso).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'long' }) : 'not given');
const spell = (k) =>
  String(k)
    .replace(/^.*\./, '')
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^./, (c) => c.toUpperCase());

/** One signature as a page to print or hand over. `labels` turns a question's key into the question. */
export function signatureLines(s, labels = {}) {
  const said = s.sent?.answers || s.sent || {};
  return [
    `${FORM[s.form] || 'Form'}, signed electronically`,
    '',
    `Signed by: ${s.signer_name}`,
    `Signed at: ${time(s.signed_at)} (our clock)`,
    `Their device said: ${time(s.signed_on_device_at)}`,
    `Signed in with a login: ${s.signer_user_id ? 'yes' : 'no'}`,
    ...(s.sent?.phone ? [`Phone given: ${s.sent.phone}`] : []),
    ...(s.sent?.email ? [`Email given: ${s.sent.email}`] : []),
    '',
    'What they agreed to:',
    s.words,
    '',
    'What they sent, exactly:',
    ...Object.entries(said)
      .filter(([, v]) => v !== null && v !== '')
      .map(([k, v]) => `${labels[k] || spell(k)}: ${typeof v === 'object' ? JSON.stringify(v) : v}`),
    '',
    `Record number: ${s.id}`,
    `Fingerprint of what was sent (SHA-256): ${s.sent_hash}`,
  ];
}

/** The signer's own copy, made on their device from what they just sent. */
export function myCopyLines({ what, name, words, answers = {}, labels = {}, at = new Date() }) {
  return [
    `My copy: ${what}`,
    `Signed by ${name}, ${at.toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'long' })}`,
    '',
    words,
    '',
    ...Object.entries(answers)
      .filter(([, v]) => String(v ?? '').trim())
      .map(([k, v]) => `${labels[k] || spell(k)}: ${v}`),
  ];
}
