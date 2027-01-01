// Who is on a work order, the word that went with it, the day we asked for and the day they gave (DR-2656, 0498).
// One record for every list a job can be on. The database ties a name to the person, and says whose phone rings.
import supabase from './supabase.js';

const no = (e) => ({ ok: false, reason: String(e?.message || e || 'no answer') });
async function call(fn, args, client) {
  try {
    const { data, error } = await client.rpc(fn, args);
    return error ? no(error) : { ok: true, data };
  } catch (e) {
    return no(e);
  }
}
/** The phones this is for ring now. It never holds anybody up: the house clock asks again for what was missed. */
export function ringForWork(ids, send = typeof fetch === 'function' ? fetch : null) {
  if (!send) return;
  for (const key of ids)
    Promise.resolve()
      .then(() =>
        send('/api/rental-alert', {
          method: 'POST',
          keepalive: true,
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ kind: 'work', key }),
        })
      )
      .catch(() => {});
}

/** Everybody on every open job this person runs. */
export async function loadGiven(client = supabase) {
  try {
    const { data, error } = await client.from('work_given').select('*').is('ended_at', null).order('given_at', { ascending: true });
    return error ? no(error) : { ok: true, rows: data || [] };
  } catch (e) {
    return no(e);
  }
}
export async function giveWork({ instance = null, kind, ref, people, word = '', by = '', title = '', place = '' }, client = supabase, ring = ringForWork) {
  const r = await call(
    'give_work',
    {
      p_instance: instance,
      p_kind: kind,
      p_ref: String(ref),
      p_people: people.map((p) => ({ name: p.name, phone: p.phone || '' })),
      p_word: word.trim() || null,
      p_by: by || null,
      p_title: title || null,
      p_place: place || null,
    },
    client
  );
  if (r.ok) ring((r.data || []).map((x) => x.id));
  return r.ok ? { ok: true, rows: r.data || [] } : r;
}
export const takeOffWork = (id, client = supabase) => call('take_off_work', { p_id: id }, client);
export async function agreeWorkDay(id, client = supabase, ring = ringForWork) {
  const r = await call('agree_work_day', { p_id: id }, client);
  if (r.ok) ring([id]);
  return r;
}
export async function answerWork(id, { on = '', word = '', done = false }, client = supabase, ring = ringForWork) {
  const r = await call('answer_work', { p_id: id, p_on: on || null, p_word: word.trim() || null, p_done: done }, client);
  if (r.ok) ring([id]);
  return r;
}
/** My own jobs: what I was told, the day asked for, the day I gave. */
export async function loadMyWork(client = supabase) {
  const r = await call('my_work', {}, client);
  return r.ok ? { ok: true, jobs: Array.isArray(r.data) ? r.data : [] } : r;
}

export const WORK_OPS = Object.freeze({ load: loadGiven, give: giveWork, off: takeOffWork, agree: agreeWorkDay });

/** The people on one work order. */
export const givenOn = (rows, record) => (rows || []).filter((r) => record && r.kind === record.kind && r.ref === String(record.id));

const plain = (s) =>
  ` ${String(s || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()} `;
/** Everybody whose whole name, or a first name nobody else here has, is in these words. */
export function peopleNamedIn(words, people) {
  const said = plain(words);
  const list = (people || []).filter((p) => p?.name);
  return list.filter((p) => {
    const first = plain(p.name).trim().split(' ')[0];
    return said.includes(plain(p.name)) || (said.includes(` ${first} `) && list.filter((q) => plain(q.name).trim().split(' ')[0] === first).length === 1);
  });
}
/** "Ann", "Ann and Bo", "Ann, Bo and Cy" */
export const namesOf = (names) => (names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
/** "Fri, Jan 8" */
export const dayWords = (d) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }) : '';
export const needsMoreTime = (r) => Boolean(r?.expected_on && r.wanted_by && r.expected_on > r.wanted_by);

/** What happened, in words a person can check: who has it in the app, and who has to be texted. */
export function givenWords(rows, asked) {
  const has = rows.filter((r) => r.user_id).map((r) => r.name);
  const not = rows.filter((r) => !r.user_id).map((r) => r.name);
  if (!rows.length) return `Given to ${namesOf(asked)}.`;
  return [
    `Given to ${namesOf(rows.map((r) => r.name))}.`,
    has.length && `It is on ${has.length === 1 ? `${has[0]}’s` : 'their'} list now.`,
    not.length && `${namesOf(not)} ${not.length === 1 ? 'has' : 'have'} no sign-in here yet, so text ${not.length === 1 ? 'them' : 'each of them'} the job.`,
  ]
    .filter(Boolean)
    .join(' ');
}
/** The same word and day, as one line for a list that keeps its own notes. */
export const wordLine = (names, word, by) =>
  [`To ${namesOf(names)}:`, word.trim() || (by ? '' : 'it is yours.'), by && `We would like it done by ${dayWords(by)}.`].filter(Boolean).join(' ');
