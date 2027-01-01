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
export const ringFor = (kind, key, send = typeof fetch === 'function' ? fetch : null) =>
  send
    ? Promise.resolve()
        .then(() =>
          send('/api/rental-alert', {
            method: 'POST',
            keepalive: true,
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ kind, key }),
          })
        )
        .catch(() => null)
    : Promise.resolve(null);

export const ringForJoin = (key) => ringFor('join', key);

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
 * Pure. A team as it is drawn, in the order it was put in (0474): whoever was put above the first leader, then each leader with the people
 * who serve with them, then the rest. With one leader the rest are that leader's, because there is nobody else to stand under.
 */
export function teamTree(rows = []) {
  const leaders = rows.filter((r) => r.job === 'leader');
  const under = (p) => leaders.find((l) => l.id === p.serves_with)?.id;
  const top = leaders.length ? rows.slice(0, rows.indexOf(leaders[0])).filter((p) => !under(p)) : [];
  const others = rows.filter((r) => r.job !== 'leader' && !top.includes(r));
  const led = leaders.map((l) => ({ leader: l, people: others.filter((p) => (leaders.length === 1 ? true : under(p) === l.id)) }));
  const placed = new Set(led.flatMap((x) => x.people));
  return { top, led, rest: others.filter((p) => !placed.has(p)) };
}
/** Where the people under nobody start, when a team has two leaders or more. It can be passed, and it is never moved. */
export const REST = 'rest';
/** Pure. The team as one list to slide: the same order the page draws. */
export function slideRows(rows = []) {
  const { top, led, rest } = teamTree(rows);
  const line = (p, depth) => ({
    id: p.id,
    name: p.name,
    picture: p.picture,
    leads: p.job === 'leader',
    depth,
    note: [p.job === 'leader' ? 'Leader' : p.job === 'assistant' ? 'Assistant' : '', p.part].filter(Boolean).join(' · '),
  });
  return [
    ...top.map((p) => line(p, 0)),
    ...led.flatMap(({ leader, people }) => [line(leader, 0), ...people.map((p) => line(p, 1))]),
    ...(led.length > 1 ? [{ id: REST, name: 'With the whole team', fixed: true }] : []),
    ...rest.map((p) => line(p, 0)),
  ];
}
/**
 * Pure. The list with one row slid from one place to another. With two leaders or more, a leader takes their people along and passes a
 * whole team at a time, so nobody is left standing under somebody else. The same list comes back when there is nowhere to go yet.
 */
export function slid(list, from, to) {
  const at = Math.max(0, Math.min(list.length - 1, to));
  const next = [...list];
  if (!list[from].leads || !list.some((r) => r.id === REST)) {
    if (at === from) return list;
    next.splice(at, 0, next.splice(from, 1)[0]);
    return next;
  }
  const breaks = (i) => i >= list.length || list[i].leads || list[i].id === REST;
  let end = from + 1;
  while (!breaks(end)) end += 1;
  if (at >= from && at < end) return list;
  const rest = list.findIndex((r) => r.id === REST);
  if (at > from && (at >= rest || !breaks(at + 1))) return list;
  const led = list.slice(0, at).some((r) => r.leads);
  if (at < from && led && !list[at].leads) return list;
  const team = next.splice(from, end - from);
  next.splice(at < from ? at : at + 1 - team.length, 0, ...team);
  return next;
}
/** Pure. What a slid list says: everybody in order, and the leader each one now stands under. */
export function readSlid(list) {
  let leader = null;
  const ids = [];
  const under = [];
  for (const r of list) {
    if (r.id === REST) leader = null;
    else {
      ids.push(r.id);
      under.push(r.leads ? null : leader);
      if (r.leads) leader = r.id;
    }
  }
  return { ids, under };
}
/** Save where everybody on one team stands. The database decides who may (0474). */
export async function arrangeTeam(ministry, list) {
  const church = await churchInstanceId();
  if (!church) return false;
  const { ids, under } = readSlid(list);
  const got = await rpc('ministry_arrange', { p_instance: church, p_ministry: ministry, p_ids: ids, p_with: under });
  return got.ok && got.data === true;
}
/** (ministry) => may the person signed in arrange it? Nobody may until the database has said so. */
export async function loadArranges() {
  if (!(await signedInNow())) return () => false;
  const church = await churchInstanceId();
  const got = church ? await rpc('teams_i_arrange', { p_instance: church }) : { ok: false };
  const mine = got.ok && Array.isArray(got.data) ? got.data : [];
  return (id) => mine.includes('*') || mine.includes(id);
}

/** One ministry's own space (0476): { runs, on_team, guidelines, notes }. Notes are null for somebody not on that team; null when it is not theirs. */
export async function loadSpace(ministry) {
  if (!(await signedInNow())) return null;
  const church = await churchInstanceId();
  const got = church ? await rpc('team_space', { p_instance: church, p_ministry: ministry }) : { ok: false };
  return got.ok ? got.data : null;
}
export async function sayToTeam(ministry, words) {
  const church = await churchInstanceId();
  const got = church ? await rpc('team_say', { p_instance: church, p_ministry: ministry, p_words: words }) : { ok: false };
  if (got.ok && got.data) ringFor('team-note', got.data);
  return Boolean(got.ok && got.data);
}
export const takeNoteBack = async (id) => (await rpc('team_unsay', { p_note: id })).data === true;
