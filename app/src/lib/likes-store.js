// =============================================================================
// likes-store — who likes a lesson, how many, and what is liked most (DR-2379)
// =============================================================================
// Darrell 2026-12-25: "Is there a way to add a like button to the lessons?" and "we
// also are supposed to be allowed to see what others like the most". One small store
// for each kind of thing that can be liked, read once and shared by every screen that
// shows it. Nothing here needs React (lib/likes.js has the hook). The database (0395) keeps one like per person; the count is always its own.
// =============================================================================
const NONE = Object.freeze({ likes: 0, mine: false });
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

const db = async () => (await import('./supabase.js')).supabase;

/** Read the counts. A failed read keeps what is shown and is asked again next time. */
export function loadLikes(kind, { client = null, again = false } = {}) {
  const s = storeOf(kind);
  if (s.asked && !again) return s.asked;
  s.asked = (async () => {
    try {
      const { data, error } = await (client || (await db())).rpc('liked', { p_kind: kind });
      if (error || !Array.isArray(data)) throw error || new Error('unread');
      put(kind, Object.fromEntries(data.map((r) => [r.id, { likes: Number(r.likes) || 0, mine: !!r.mine }])));
    } catch {
      s.asked = null;
    }
    return s.rows;
  })();
  return s.asked;
}

/** Like it, or take the like back. Shown at once; put back if the server did not take it. */
export async function setLike(kind, id, on, { client = null } = {}) {
  const was = likesOf(kind, id);
  const show = (row) => put(kind, { ...storeOf(kind).rows, [id]: row });
  show({ likes: Math.max(0, was.likes + (on === was.mine ? 0 : on ? 1 : -1)), mine: on });
  try {
    const { data, error } = await (client || (await db())).rpc('like_it', { p_kind: kind, p_id: id, p_on: on });
    if (error) throw error;
    show({ likes: Number(data) || 0, mine: on });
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
