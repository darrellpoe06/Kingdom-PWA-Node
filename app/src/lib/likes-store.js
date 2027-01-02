// =============================================================================
// likes-store — who likes a lesson, how many, and what is liked most (DR-2379)
// =============================================================================
// Darrell 2026-12-25: "Is there a way to add a like button to the lessons?" and "we
// also are supposed to be allowed to see what others like the most". One small store
// for each kind of thing that can be liked, read once and shared by every screen that
// shows it. Nothing here needs React (lib/likes.js has the hook). The database (0395) keeps one like per person; the count is always its own.
// =============================================================================
const NONE = Object.freeze({ likes: 0, mine: false, key: null, kinds: Object.freeze({}) });
const NO_LIKE = 'thumbs-down'; // Wrestling is kept and shown, and never counted as a like
const stores = new Map();
export function storeOf(kind) {
  if (!stores.has(kind)) stores.set(kind, { rows: Object.freeze({}), asked: null, hearers: new Set() });
  return stores.get(kind);
}
function put(kind, rows) {
  const s = storeOf(kind);
  s.rows = Object.freeze(rows);
  for (const f of s.hearers) f();
}

export const lessonLikeId = (courseKey, lessonId) => `${courseKey}/${lessonId}`;
export const likesOf = (kind, id) => storeOf(kind).rows[id] || NONE;
/** Every id of this kind anyone likes, the most liked first. */
export function mostLiked(rows) {
  return Object.keys(rows || {})
    .filter((id) => rows[id].likes > 0)
    .sort((a, b) => rows[b].likes - rows[a].likes || a.localeCompare(b));
}

/** Any list, the most hearts first; everything with none keeps the order it had. */
export const byHearts = (list, rows, idOf) =>
  list
    .map((x, i) => [x, i, (rows && rows[idOf(x)] && rows[idOf(x)].likes) || 0])
    .sort((a, b) => b[2] - a[2] || a[1] - b[1])
    .map(([x]) => x);

/** What this person gave a heart, the most liked first. */
export const mineLiked = (rows) => mostLiked(Object.fromEntries(Object.entries(rows || {}).filter(([, r]) => r.mine)));

/** How many OTHER people gave it a heart. */
export const othersCount = (r) => r.likes - (r.mine && r.key !== NO_LIKE ? 1 : 0);
/** What other people gave a heart and this person did not (DR-2670), the most of them first. `kept`: ones hearted from this very list, which stay until it is opened again, so nothing moves under a finger. */
export const othersLiked = (rows, kept = null) =>
  Object.keys(rows || {})
    .filter((id) => othersCount(rows[id]) > 0 && (!rows[id].mine || (kept && kept.has(id))))
    .sort((a, b) => othersCount(rows[b]) - othersCount(rows[a]) || a.localeCompare(b));

/** How All Lessons is sorted, remembered on this device; a door can ask for one before it opens. */
export const ALL_SORTS = Object.freeze([
  { key: 'newest', label: 'Newest' },
  { key: 'hearts', label: 'Most hearts' },
  { key: 'mine', label: 'Your hearts' },
  { key: 'others', label: 'Others’ hearts' },
]);
const SORT_KEY = 'poe-learn-all-sort';
export function allSort() {
  try {
    const v = globalThis.localStorage.getItem(SORT_KEY);
    return ALL_SORTS.some((s) => s.key === v) ? v : 'newest';
  } catch {
    return 'newest';
  }
}
export function setAllSort(v) {
  try {
    globalThis.localStorage.setItem(SORT_KEY, v);
  } catch {
    /* a private window: this visit still has it */
  }
}

// Handed in by lib/likes.js, the screens' side of this store. The lesson books lean on this file for their order, and a book
// that named the database's file would be renamed with every release (DR-2459).
export const likesDb = { open: null };
const db = async () => likesDb.open();

/** Read the counts. A failed read keeps what is shown and is asked again next time. */
export function loadLikes(kind, { client = null, again = false } = {}) {
  const s = storeOf(kind);
  if (s.asked && !again) return s.asked;
  s.asked = (async () => {
    try {
      const { data, error } = await (client || (await db())).rpc('liked', { p_kind: kind });
      if (error || !Array.isArray(data)) throw error || new Error('unread');
      put(kind, Object.fromEntries(data.map((r) => [r.id, rowOf(r)])));
    } catch {
      // A page can hold hundreds of hearts: one failed read is asked again in a while, not by each.
      const t = setTimeout(() => {
        s.asked = null;
      }, 30000);
      if (t && t.unref) t.unref();
    }
    return s.rows;
  })();
  return s.asked;
}

const NOBODY = Object.freeze({ names: Object.freeze([]), more: 0 });
export const whoKind = (kind) => `who:${kind}`;
export const whoHearted = (kind, id) => storeOf(whoKind(kind)).rows[id] || NOBODY;
/** Who hearted each thing, as far as this reader may be told (0507). Signed out, or an older database: nobody is named. */
export function loadWho(kind, { client = null, again = false } = {}) {
  const s = storeOf(whoKind(kind));
  if (s.asked && !again) return s.asked;
  s.asked = (async () => {
    try {
      const { data, error } = await (client || (await db())).rpc('hearted_by', { p_kind: kind });
      if (error || !Array.isArray(data)) throw error || new Error('unread');
      put(whoKind(kind), Object.fromEntries(data.map((r) => [r.id, { names: Array.isArray(r.names) ? r.names : [], more: Number(r.more) || 0 }])));
    } catch {
      put(whoKind(kind), {});
    }
    return s.rows;
  })();
  return s.asked;
}
/** "Ann Lee, Bo Cole and 3 more hearted this". Pure. */
export function namesLine({ names, more }) {
  if (!names.length) return '';
  const first = names.slice(0, 2).map((p) => p.name);
  const rest = names.length - first.length + more;
  return `${rest ? `${first.join(', ')} and ${rest} more` : first.join(' and ')} hearted this`;
}
/** Is my name told? Given true or false it is set first. null: it could not be read or kept. */
export async function myHeartName(shown = null, { client = null } = {}) {
  try {
    const { data, error } = await (client || (await db())).rpc('my_heart_name', { p_shown: shown });
    return error || typeof data !== 'boolean' ? null : data;
  } catch {
    return null;
  }
}

/** The server's row, as the screens read it. Before 0397 it has no kinds: they are plain likes. */
function rowOf(r) {
  const likes = Number(r.likes) || 0;
  return { likes, mine: !!r.mine, key: r.my_key || (r.mine ? 'like' : null), kinds: r.kinds || (likes ? { like: likes } : {}) };
}

/** The row after one person's reaction changes. Pure. */
export function withReaction(was, key) {
  const kinds = { ...was.kinds };
  if (was.key) kinds[was.key] = (kinds[was.key] || 0) - 1;
  if (key) kinds[key] = (kinds[key] || 0) + 1;
  for (const k of Object.keys(kinds)) if (kinds[k] <= 0) delete kinds[k];
  const likes = Object.entries(kinds).reduce((n, [k, c]) => n + (k === NO_LIKE ? 0 : c), 0);
  return { likes, mine: !!key, key: key || null, kinds };
}

/** "You and 6 others", from the counts alone; nobody is named. Pure. */
export function whoLikes(row) {
  const all = Object.values(row.kinds || {}).reduce((n, c) => n + c, 0);
  if (!all) return '';
  if (!row.mine) return `${all} ${all === 1 ? 'like' : 'likes'}`;
  const others = all - 1;
  return others ? `You and ${others} ${others === 1 ? 'other' : 'others'}` : 'You';
}

/** React, switch, or (null) take it back. Shown at once; put back if the server did not take it. */
export async function react(kind, id, key, { client = null } = {}) {
  const was = likesOf(kind, id);
  const show = (row) => put(kind, { ...storeOf(kind).rows, [id]: row });
  show(withReaction(was, key));
  try {
    const { data, error } = await (client || (await db())).rpc('react_to', { p_kind: kind, p_id: id, p_key: key });
    if (error) throw error;
    show(data ? rowOf(data) : NONE);
    return { ok: true };
  } catch (e) {
    show(was);
    return { ok: false, reason: /sign-in|permission|JWT/i.test(String((e && e.message) || '')) ? 'signed-out' : 'unreachable' };
  }
}

/** Test seam. */
export function resetLikes() {
  for (const kind of stores.keys()) {
    storeOf(kind).asked = null;
    put(kind, {});
  }
}
