// A mark for this phone, made here by chance and kept here (DR-2473). It says nothing about the phone or the person; the server
// keeps only a scramble of it, for 90 days, to notice that two accounts were opened on one phone.
const KEY = 'poe-this-phone';
export function thisPhone(store = globalThis.localStorage, c = globalThis.crypto) {
  try {
    let m = store.getItem(KEY);
    if (!m) {
      m = [...c.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join('');
      store.setItem(KEY, m);
    }
    return m;
  } catch {
    return '';
  }
}
/** Another way in that was opened on this phone, hidden but for its end: [{ kind, ends }]. [] when none, or when it could not be asked. */
export async function alsoOnThisPhone(client) {
  const mark = thisPhone();
  if (!mark) return [];
  try {
    const { data, error } = await client.rpc('account_on_this_phone', { p_mark: mark });
    return !error && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
