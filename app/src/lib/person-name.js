// A title, a first name and a last name (0417, DR-2457). The title is the church's to give; the name is the person's own.
import supabase from './supabase.js';
import { CHURCH_TITLES, fullName } from './bus-ministry.js';

const ENDING = /^(jr|sr|ii|iii|iv)\.?$/i;
const JOINS = new Set(['van', 'von', 'de', 'del', 'della', 'der', 'den', 'di', 'da', 'du', 'la', 'le', 'st', 'st.', 'bin', 'al', 'el']);

/** A first guess at the parts of a written name. It is only offered; a person looks at it before it is saved. */
export function splitName(written) {
  let rest = String(written || '')
    .trim()
    .replace(/\s+/g, ' ');
  const title = [...CHURCH_TITLES].sort((a, b) => b.length - a.length).find((t) => rest.toLowerCase().startsWith(`${t.toLowerCase()} `)) || '';
  rest = rest.slice(title.length).trim();
  const w = rest.split(' ').filter(Boolean);
  if (w.length < 2) return { title, first: rest, last: '' };
  let at = w.length - 1;
  if (at > 1 && ENDING.test(w[at])) at -= 1;
  while (at > 1 && JOINS.has(w[at - 1].toLowerCase())) at -= 1;
  return { title, first: w.slice(0, at).join(' '), last: w.slice(at).join(' ') };
}

/** By last name, then first; a person with no last name yet goes by the name shown. */
export const byLastName = (names) => (a, b) => {
  const key = (p) => {
    const n = names[p.userId] || {};
    const s = n.first ? n : splitName(p.displayName);
    return `${s.last || s.first} ${s.first}`.toLowerCase();
  };
  return key(a).localeCompare(key(b));
};

/** My own first and last name, everywhere I am. */
export async function saveMyName(first, last) {
  const { data, error } = await supabase.rpc('set_my_name', { p_first: first, p_last: last });
  return !error && data === true;
}

/** { userId: { title, first, last, shown } } for the church's office; {} for anyone else or when it could not be read. */
export async function loadChurchNames(instanceId) {
  if (!instanceId) return {};
  const { data, error } = await supabase.rpc('church_names', { p_instance: instanceId });
  if (error || !Array.isArray(data)) return {};
  return Object.fromEntries(data.map((r) => [r.user_id, { title: r.title || '', first: r.first_name || '', last: r.last_name || '', shown: r.shown || '' }]));
}

/** The office names a person in this church: { shown } or { problem }. */
export async function nameInChurch(instanceId, userId, { title = '', first = '', last = '' }) {
  const { data, error } = await supabase.rpc('church_set_person_name', {
    p_instance: instanceId,
    p_person: userId,
    p_title: title,
    p_first: first,
    p_last: last,
  });
  return error || !data ? { problem: 'That did not save. Check the connection and try again.' } : { shown: data };
}
export { CHURCH_TITLES, fullName };
