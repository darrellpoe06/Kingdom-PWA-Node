// The week's Bible study sheet, and what a person writes on it (DR-2631, 0487). Every letter is on the phone as it is typed, and goes to
// their account when there is a signal. Nobody but the writer ever reads it.
import supabase from './supabase.js';

const WAIT = 12000;
const slow = () => new Promise((go) => setTimeout(() => go({ error: { message: 'no answer' } }), WAIT));
const KEPT = 'poetech.study.sheets';
const mineKey = (uid, sheet) => `poetech.study.notes.${uid || 'here'}.${sheet}`;
const read = (k) => {
  try {
    return JSON.parse(window.localStorage.getItem(k) || 'null');
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    window.localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};

/** Every week there is, newest first. With no signal, the ones this phone has seen. */
export async function loadSheets(client = supabase) {
  const r = await Promise.race([
    client
      .from('study_sheets')
      .select('id, day, title, preached_on, passage, speaker, points, picture')
      .eq('church', 'colg')
      .order('day', { ascending: false })
      .limit(200),
    slow(),
  ]).catch((e) => ({ error: e }));
  if (!r.error && Array.isArray(r.data)) {
    write(KEPT, r.data.slice(0, 60));
    return { ok: true, sheets: r.data };
  }
  const kept = read(KEPT);
  return { ok: false, sheets: Array.isArray(kept) ? kept : [] };
}

export async function whoIsIt(client = supabase) {
  try {
    const { data } = await client.auth.getSession();
    return data?.session?.user?.id || null;
  } catch {
    return null;
  }
}

/** What they wrote: the phone's copy when it holds something not sent yet, else the account's. */
export async function loadNotes(sheet, uid, client = supabase) {
  const here = read(mineKey(uid, sheet));
  if (!uid || here?.waiting) return here?.notes || {};
  const r = await Promise.race([client.from('study_notes').select('notes').eq('sheet_id', sheet).maybeSingle(), slow()]).catch((e) => ({ error: e }));
  if (r.error) return here?.notes || {};
  const notes = r.data?.notes || {};
  write(mineKey(uid, sheet), { notes, waiting: false });
  return notes;
}
/** On the phone at once. Returns false only when the phone will not keep anything. */
export const keepHere = (sheet, uid, notes) => write(mineKey(uid, sheet), { notes, waiting: true });
/** To their account. 'saved', 'here' (not signed in: it stays on this phone) or 'waiting' (no signal yet). */
export async function sendNotes(sheet, uid, notes, client = supabase) {
  if (!uid) return 'here';
  const r = await Promise.race([
    client.from('study_notes').upsert({ sheet_id: sheet, user_id: uid, notes, updated_at: new Date().toISOString() }, { onConflict: 'sheet_id,user_id' }),
    slow(),
  ]).catch((e) => ({ error: e }));
  if (r.error) return 'waiting';
  const now = read(mineKey(uid, sheet));
  // Something typed while this was on its way is still waiting.
  if (JSON.stringify(now?.notes) === JSON.stringify(notes)) write(mineKey(uid, sheet), { notes, waiting: false });
  return 'saved';
}

/** The sheet and the notes as plain words, to send or paste. */
export function asWords(sheet, notes, dayWords) {
  return [
    `${sheet.title}, ${dayWords(sheet.day)}`,
    [sheet.passage, sheet.speaker].filter(Boolean).join(' · '),
    '',
    ...sheet.points.flatMap((p, i) => [`${i + 1}. ${p}`, ...(notes[i] ? [notes[i]] : []), '']),
    ...(notes.more ? ['More notes', notes.more] : []),
  ]
    .join('\n')
    .trim();
}
