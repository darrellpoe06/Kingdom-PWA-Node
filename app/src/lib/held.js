// held: a change made with no signal is kept on this phone, shown as waiting, and sent once when the signal is back (DR-2466).
//
// Darrell 2026-12-27: the app must work with what is on the phone. It could open with no signal, and every change made
// there was refused. A church save goes through here in the words it always used: held.from('bus_vans').insert(row).
//
//   Good signal: sent as before.             No answer: kept under the person who made it, in order.
//   Sent twice by a bad signal: lands once, because a new row carries its own id.
//   Someone else changed the same thing while it waited: theirs is not written over. The person is asked.
//   Refused by the church's own rules: said, and never tried again by itself.
//
// Only the lists named in HOLDS wait. Money, the vault, clinical records, rentals' bookings and terms, and who
// may open what need the signal.
import supabase from './supabase.js';
import { kept, offline, whose } from './kept.js';

export const HELD_KEY = 'poe.held.v1';
export const HELD_CHANGED = 'poetech:held-changed';
const WAIT_MS = 12000;
const MOST_CHARS = 700000;

const named =
  (what, ...fields) =>
  (r) => {
    const said = fields.map((f) => r[f]).filter((v) => typeof v === 'string' && v.trim());
    return said.length ? `${what}: ${said.join(', ').slice(0, 80)}` : what;
  };
/** The lists whose changes wait, and how each is named to the person. */
export const HOLDS = Object.freeze({
  bus_schedule: named('Bus schedule', 'service_date', 'route_name', 'driver_name'),
  bus_vans: named('Van', 'name'),
  bus_routes: named('Bus route', 'name'),
  bus_drivers: named('Bus team', 'display_name'),
  bus_reminders: named('Bus reminder', 'service_date', 'driver_name'),
  bus_messages: named('Message to the bus team', 'body'),
  bus_requests: named('Bus request', 'title'),
  bus_ride_requests: named('Ride request', 'rider_name', 'service_date'),
  choir_songs: named('Choir song', 'title'),
  choir_schedule: named('Choir schedule', 'service_date'),
  choir_messages: named('Message to the choir', 'body'),
  choir_absences: named('Choir absence', 'start_date'),
  choir_song_loves: named('A song you love'),
  choir_rendition_loves: named('A song you love'),
  church_service_programs: named('Order of service', 'title', 'service_date'),
  church_service_segments: named('Part of the service', 'title'),
  church_service_program_changes: named('Order of service note'),
  ministry_ops: named('Ministry work', 'title'),
  events: named('Calendar', 'title'),
  ministry_meetings: named('Meeting', 'title'),
  church_classes: named('Class', 'name'),
  church_class_students: named('Class list'),
  church_class_marks: named('Class attendance', 'class_date'),
  church_class_reads: named('Lesson read', 'lesson_title'),
  church_class_honors: named('Class honor'),
  church_class_lessons: named('Class lesson', 'title'),
  lesson_questions: named('Answer to a question'),
  feedback: named('Your feedback'),
  church_documents: named('A paper on your shelf', 'title'),
  tenant_maintenance_requests: named('Work order', 'title'),
  tenant_messages: named('Message', 'body'),
  tenancy_notes: named('Note on the record', 'body'),
  request_documentation: named('Work order picture or note', 'note'),
});

const shelf = () => {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
};
function readAll() {
  try {
    const all = JSON.parse(shelf()?.getItem(HELD_KEY) || '{}');
    return all && typeof all === 'object' && !Array.isArray(all) ? all : {};
  } catch {
    return {};
  }
}
function tell(table) {
  try {
    window.dispatchEvent(new CustomEvent(HELD_CHANGED, { detail: { table } }));
  } catch {
    /* no window */
  }
}
/** What this person has waiting, oldest first. */
export function heldChanges(uid = whose()) {
  const mine = uid ? readAll()[uid] : null;
  return Array.isArray(mine) ? mine : [];
}
function write(uid, list, table) {
  const all = readAll();
  if (list.length) all[uid] = list;
  else delete all[uid];
  try {
    const words = JSON.stringify(all);
    if (words.length > MOST_CHARS * 3) return false;
    shelf().setItem(HELD_KEY, words);
  } catch {
    return false; // the phone is full or shut: say so, never claim it was kept
  }
  tell(table);
  return true;
}
const edit = (uid, n, change, table) =>
  write(
    uid,
    heldChanges(uid).flatMap((h) => (h.n === n ? (change ? [{ ...h, ...change }] : []) : [h])),
    table
  );

const newId = () => globalThis.crypto.randomUUID();
const eqId = (op) => (op.where || []).find(([how, col]) => how === 'eq' && col === 'id')?.[2] || null;
// 07:30 and 07:30:00 are one time, and a moment written two ways is one moment.
const plain = (v) => {
  if (typeof v !== 'string') return JSON.stringify(v ?? null);
  if (/^\d{2}:\d{2}(:00)?$/.test(v)) return v.slice(0, 5);
  return /^\d{4}-\d{2}-\d{2}[T ]\d{2}:/.test(v) && !Number.isNaN(Date.parse(v)) ? String(Date.parse(v)) : v;
};
const same = (a, b) => plain(a) === plain(b);
const adds = (op) => op.kind === 'insert' || op.kind === 'ask';
const rowsOf = (op) => (Array.isArray(op.rows) ? op.rows : [op.rows]);
const touches = (h, id) => (adds(h.op) ? rowsOf(h.op).some((r) => r.id === id) : eqId(h.op) === id);

/** The request never reached the church, or nothing answered. A refusal is an answer. */
export function neverArrived(res) {
  if (!res || !res.error) return false;
  const { error, status } = res;
  if (error.held === 'no-answer') return true;
  if (status === 0 || status === 502 || status === 503 || status === 504) return true;
  return !error.code && /failed to fetch|networkerror|load failed|network request failed|fetch failed|aborted|timed? ?out/i.test(String(error.message || ''));
}
const lapsed = (res) => res.status === 401 || /^PGRST30[1-3]$/.test(String(res.error?.code || '')) || /jwt/i.test(String(res.error?.message || ''));

async function send(op, wait = WAIT_MS) {
  let q = op.kind === 'ask' ? supabase.rpc(op.fn, op.args) : supabase.from(op.table);
  if (op.kind === 'read') q = q.select('*').eq('id', op.id).maybeSingle();
  else if (op.kind === 'insert') q = q.insert(op.rows);
  else if (op.kind === 'upsert') q = op.opts ? q.upsert(op.rows, op.opts) : q.upsert(op.rows);
  else if (op.kind === 'update') q = q.update(op.patch);
  else if (op.kind === 'delete') q = q.delete();
  for (const [how, col, val] of op.where || []) q = q[how](col, val);
  if (op.select) q = q.select(op.select);
  if (op.one) q = q[op.one]();
  let timer;
  const slow = new Promise((go) => {
    timer = setTimeout(() => go({ data: null, error: { held: 'no-answer', message: 'no answer' } }), wait);
  });
  try {
    return (await Promise.race([q, slow])) || { data: null, error: null };
  } catch (error) {
    return { data: null, error };
  } finally {
    clearTimeout(timer);
  }
}

/** The row as this phone last knew it, so a later change by someone else can be seen. */
function before(op, uid) {
  const id = eqId(op);
  if (!id) return null;
  const rows = withHeld(op.table, kept(`rows:${op.table}`)?.value || [], uid);
  return rows.find((r) => r.id === id) || null;
}

function hold(op, uid, was) {
  const list = heldChanges(uid);
  let keepOp = op;
  if (op.kind === 'update' && was) {
    // Only what the person really changed is kept, so it cannot undo someone else's work on the rest of the row.
    const patch = Object.fromEntries(Object.entries(op.patch).filter(([k, v]) => k === 'updated_by' || !same(v, was[k])));
    keepOp = { ...op, patch };
  }
  const about = adds(op) || op.kind === 'upsert' ? rowsOf(op)[0] || {} : { ...(was || {}), ...(op.patch || {}) };
  const item = {
    n: newId(),
    at: Date.now(),
    op: keepOp,
    was: op.kind === 'update' && was ? Object.fromEntries(Object.keys(keepOp.patch).map((k) => [k, was[k] ?? null])) : null,
    words: HOLDS[op.table](about),
  };
  if (JSON.stringify(item).length > MOST_CHARS) return false;
  return write(uid, [...list, item], op.table);
}

async function run(op) {
  const uid = whose();
  if (!uid || !HOLDS[op.table]) return send(op);
  const was = before(op, uid);
  const id = eqId(op);
  const behind = id && heldChanges(uid).some((h) => h.op.table === op.table && touches(h, id));
  let res = null;
  if (!behind && !offline()) {
    res = await send(op);
    if (!neverArrived(res)) return res;
  }
  if (!hold(op, uid, was)) return res || { data: null, error: { message: 'no signal, and this phone could not keep it' } };
  if (behind && !offline()) sendHeld();
  const row = adds(op) || op.kind === 'upsert' ? rowsOf(op) : id ? [{ ...(was || {}), id, ...(op.patch || {}) }] : [];
  return { data: op.one ? row[0] || null : row, error: null, held: true };
}

/** One save, written the way the app writes them, that waits when there is no signal. */
class Save {
  constructor(op) {
    this.op = op;
  }
  with(more) {
    return new Save({ ...this.op, ...more });
  }
  eq(col, val) {
    return this.with({ where: [...(this.op.where || []), ['eq', col, val]] });
  }
  in(col, vals) {
    return this.with({ where: [...(this.op.where || []), ['in', col, vals]] });
  }
  select(cols = '*') {
    return this.with({ select: cols });
  }
  single() {
    return this.with({ one: 'single' });
  }
  maybeSingle() {
    return this.with({ one: 'maybeSingle' });
  }
  then(ok, no) {
    return run(this.op).then(ok, no);
  }
}
const withIds = (rows) => (Array.isArray(rows) ? rows.map((r) => ({ id: newId(), ...r })) : { id: newId(), ...rows });
export const held = {
  /**
   * A change the church makes for the person, by a door of its own that knows one send from another (it is given an id, so
   * a second try is the first one's answer). `row` is how it looks on the list until then.
   */
  ask: (table, fn, args, row) => new Save({ table, kind: 'ask', fn, args, rows: { id: newId(), ...row } }),
  from: (table) => ({
    insert: (rows) => new Save({ table, kind: 'insert', rows: HOLDS[table] ? withIds(rows) : rows }),
    upsert: (rows, opts) => new Save({ table, kind: 'upsert', rows, opts }),
    update: (patch) => new Save({ table, kind: 'update', patch }),
    delete: () => new Save({ table, kind: 'delete' }),
  }),
};

// A list with no id of its own: what makes two of its rows the same one.
const KEYS = { church_class_marks: ['student_id', 'class_date'] };

/** The rows with this person's waiting changes laid over them. A touched row carries `_waiting`. */
export function withHeld(table, rows, uid = whose()) {
  let out = rows || [];
  for (const h of heldChanges(uid)) {
    if (h.op.table !== table) continue;
    const id = eqId(h.op);
    if (adds(h.op)) {
      const mine = rowsOf(h.op).map((r) => ({ created_at: new Date(h.at).toISOString(), ...r, _waiting: true }));
      out = [...out.filter((r) => !mine.some((m) => m.id === r.id)), ...mine];
    } else if (h.op.kind === 'upsert' && KEYS[table]) {
      const mine = rowsOf(h.op).map((r) => ({ ...r, _waiting: true }));
      out = [...out.filter((r) => !mine.some((m) => KEYS[table].every((k) => m[k] === r[k]))), ...mine];
    } else if (h.op.kind === 'update' && id) out = out.map((r) => (r.id === id ? { ...r, ...h.op.patch, _waiting: true } : r));
    else if (h.op.kind === 'delete' && id) out = out.filter((r) => r.id !== id);
  }
  return out;
}

/** The same, in the shape a screen reads, with `waiting` on the ones still on this phone. */
export const shown = (table, rows, shape) => withHeld(table, rows).map((r) => (r._waiting ? { ...shape(r), waiting: true } : shape(r)));

/** Tell a list when what is waiting for it changes. Answers the way to stop. */
export function watchHeld(table, again) {
  if (typeof window === 'undefined') return () => {};
  const on = (e) => {
    if (!e.detail || !e.detail.table || e.detail.table === table) again();
  };
  window.addEventListener(HELD_CHANGED, on);
  return () => window.removeEventListener(HELD_CHANGED, on);
}

const after = {};
/** What else is done once a kept change of this list has really been sent (a ring, a chat line). */
export const whenSent = (table, go) => {
  after[table] = go;
};

async function sendOne(h, ours) {
  const { op } = h;
  const id = eqId(op);
  // A row this phone just sent was changed last by this person, not by someone else.
  if (id && op.kind === 'update' && !h.mine && !(ours.has(id) && !h.was)) {
    const now = await send({ table: op.table, kind: 'read', id });
    if (neverArrived(now) || (now.error && lapsed(now))) return 'later';
    if (!now.error && !now.data) return { why: 'gone' };
    if (now.data && h.was && Object.keys(op.patch).some((k) => k !== 'updated_by' && !same(now.data[k], h.was[k]) && !same(now.data[k], op.patch[k])))
      return { why: 'changed' };
    if (now.data && !h.was && now.data.updated_at && Date.parse(now.data.updated_at) > h.at) return { why: 'changed' };
  }
  const res = await send({ ...op, select: op.kind === 'update' ? 'id' : undefined, one: undefined });
  if (!res.error) return op.kind === 'update' && Array.isArray(res.data) && !res.data.length ? { why: 'refused' } : 'sent';
  if (neverArrived(res) || lapsed(res)) return 'later';
  if (op.kind === 'ask' && res.error.code === 'PGRST202') return 'later'; // the church's new door has not opened yet
  if (op.kind === 'insert' && String(res.error.code) === '23505' && /_pkey|\(id\)/.test(`${res.error.message} ${res.error.details || ''}`)) return 'sent'; // it had landed the first time
  return { why: 'refused', said: String(res.error.message || '').slice(0, 160) };
}

let sending = null;
/** Send what is waiting, oldest first, one at a time, from one window only. Answers how many went. */
export function sendHeld() {
  sending =
    sending ||
    (async () => {
      const uid = whose();
      if (!uid || offline() || !heldChanges(uid).some((h) => !h.why)) return 0;
      const go = async () => {
        const stuck = new Set();
        const ours = new Set();
        let went = 0;
        for (const { n } of heldChanges(uid)) {
          if (whose() !== uid) break; // someone else signed in: theirs is never sent as this person's
          const h = heldChanges(uid).find((x) => x.n === n);
          const id = h && (adds(h.op) ? rowsOf(h.op)[0]?.id : eqId(h.op));
          if (!h || h.why || stuck.has(id)) {
            if (h && id) stuck.add(id);
            continue;
          }
          const r = await sendOne(h, ours);
          if (r === 'later') break;
          if (r === 'sent') {
            edit(uid, n, null, h.op.table);
            went += 1;
            if (id) ours.add(id);
            try {
              after[h.op.table]?.(h.op);
            } catch {
              /* the change itself is in */
            }
          } else {
            if (id) stuck.add(id);
            edit(uid, n, r, h.op.table);
          }
        }
        return went;
      };
      const locks = typeof navigator !== 'undefined' && navigator.locks;
      return locks ? locks.request('poetech-held', { ifAvailable: true }, (l) => (l ? go() : 0)) : go();
    })().finally(() => {
      sending = null;
    });
  return sending;
}

/** The person's own word on one that could not go: send mine over theirs, or let it go. */
export function sendMine(n) {
  edit(whose(), n, { why: null, said: null, mine: true });
  return sendHeld();
}
export const letGo = (n) => edit(whose(), n, null);

/** Send when the signal, the app or the person comes back. Called once, by the notice in the bar. */
export function keepSending() {
  const go = () => {
    if (document.visibilityState !== 'hidden') sendHeld().catch(() => {});
  };
  const soon = setTimeout(go, 3000);
  const each = setInterval(go, 60000);
  window.addEventListener('online', go);
  document.addEventListener('visibilitychange', go);
  return () => {
    clearTimeout(soon);
    clearInterval(each);
    window.removeEventListener('online', go);
    document.removeEventListener('visibilitychange', go);
  };
}
