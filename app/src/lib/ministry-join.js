// Who is on each team, and asking to join one (0472, DR-2593). The database decides who may read an ask and who may answer it.
import supabase from './supabase.js';
import { churchInstanceId } from './church-instance.js';

const rpc = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false } : { ok: true, data };
  } catch {
    return { ok: false };
  }
};
export async function signedInNow() {
  try {
    const { data } = await supabase.auth.getSession();
    return Boolean(data?.session);
  } catch {
    return false;
  }
}
/** { media: [{ id, name, job, part, picture, serves_with, mine }] }; null when it could not be read. */
export async function loadTeams() {
  if (!(await signedInNow())) return null;
  const church = await churchInstanceId();
  if (!church) return null;
  const got = await rpc('ministry_teams', { p_instance: church });
  if (!got.ok || !Array.isArray(got.data)) return null;
  const out = {};
  for (const r of got.data) (out[r.ministry] ||= []).push(r);
  return out;
}
export async function loadAsks() {
  if (!(await signedInNow())) return [];
  const church = await churchInstanceId();
  if (!church) return [];
  const got = await rpc('join_asks', { p_instance: church });
  return got.ok && Array.isArray(got.data) ? got.data : null;
}
/** The other side's phones ring. It never holds up the one who wrote, and carries nothing but which ask. */
export const ringForJoin = (key, send = typeof fetch === 'function' ? fetch : null) =>
  send
    ? Promise.resolve()
        .then(() =>
          send('/api/rental-alert', {
            method: 'POST',
            keepalive: true,
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ kind: 'join', key }),
          })
        )
        .catch(() => null)
    : Promise.resolve(null);

export const WHY = Object.freeze({
  'signed-out': 'Sign in first, then ask.',
  'on-it': 'You are already on this team.',
  many: 'That is a lot at once. Try again later.',
  long: 'That is too long. Make it shorter.',
  words: 'Write something first.',
  'not-yours': 'This one is not yours to answer.',
  answered: 'Somebody already answered this one.',
});
const NOT_SENT = 'That did not go through. Your words are still here. Try again.';
const done = (got) => {
  const id = got.data?.id;
  if (got.ok && (id || got.data?.status) && !got.data.why) return { ok: true, id, status: got.data.status };
  return { ok: false, why: WHY[got.data?.why] || NOT_SENT };
};
export async function askToJoin(ministry, words) {
  const church = await churchInstanceId();
  const r = done(church ? await rpc('join_ask', { p_instance: church, p_ministry: ministry, p_words: words }) : { ok: false });
  if (r.ok) ringForJoin(r.id);
  return r;
}
export async function sayOnAsk(id, words) {
  const r = done(await rpc('join_say', { p_ask: id, p_words: words }));
  if (r.ok) ringForJoin(id);
  return r;
}
export async function answerAsk(id, answer) {
  const r = done(await rpc('join_answer', { p_ask: id, p_answer: answer }));
  if (r.ok && answer !== 'taken-back') ringForJoin(id);
  return r;
}

/**
 * Pure. A team as it is drawn: each leader with the people who serve with them, then the rest. With one leader the rest are that
 * leader's, because there is nobody else to stand under.
 */
export function teamTree(rows = []) {
  const leaders = rows.filter((r) => r.job === 'leader');
  const others = rows.filter((r) => r.job !== 'leader');
  const led = leaders.map((l) => ({ leader: l, people: others.filter((p) => (leaders.length === 1 ? true : p.serves_with === l.id)) }));
  const placed = new Set(led.flatMap((x) => x.people));
  return { led, rest: others.filter((p) => !placed.has(p)) };
}
