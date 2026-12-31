// The people pick the movie (DR-2589, 0469). A vote is one phone's, holds no name, and can be taken back.
import { supabase } from './supabase.js';
import { churchInstanceId } from './church-instance.js';

export const KINDS = Object.freeze({
  bible: 'Bible story',
  true: 'True story',
  family: 'For the family',
  kids: 'For children',
  story: 'A story of faith',
  music: 'Music',
  teaching: 'Teaching',
});
const work = async (go) => {
  try {
    const { data, error } = await go();
    return error ? { ok: false, why: 'offline' } : { ok: true, data };
  } catch {
    return { ok: false, why: 'offline' };
  }
};
const answer = async (fn, args) => {
  const r = await work(() => supabase.rpc(fn, args));
  return r.ok ? r.data : r;
};
const KEPT = 'poetech.movie.voter';
let inHand = null;
/** This phone's own random mark. It says nothing about the person. */
export function myMark() {
  try {
    const had = window.localStorage.getItem(KEPT);
    if (had) return had;
    const made = crypto.randomUUID();
    window.localStorage.setItem(KEPT, made);
    return made;
  } catch {
    return (inHand ||= crypto.randomUUID());
  }
}
export const picks = () => work(() => supabase.rpc('movie_picks_list', { p_mark: myMark() }));
export const vote = (id, on) => answer('movie_vote', { p_pick: id, p_mark: myMark(), p_on: on });
export const askFor = (title, kind, series) => answer('movie_ask_for', { p_title: title, p_kind: kind, p_series: series });

const table = () => supabase.from('church_movie_picks');
/** Every title for whoever runs movie night, the ones waiting first. */
export async function allPicks() {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return { ok: false, why: 'offline' };
  return work(() => table().select('*').eq('instance_id', church).order('asked_at', { ascending: false }).limit(500));
}
export const changePick = (id, p) => work(() => table().update(p).eq('id', id).select().single());
export async function addPick(p) {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return { ok: false, why: 'offline' };
  return work(() =>
    table()
      .insert({ ...p, instance_id: church, status: 'up' })
      .select()
      .single()
  );
}

export const WHY = Object.freeze({
  title: 'Please write the name of the movie, without a link.',
  rest: 'Many people are here at once. Please try again in a few minutes.',
  closed: 'That one is not on the list any more.',
  mark: 'This phone could not keep your vote. Please try again.',
  offline: 'We could not reach the church’s list. Please try again.',
});
/** The list for one type, or all of it, the most wanted first. */
export const ofKind = (list, kind) => (kind === 'all' ? list : list.filter((p) => p.kind === kind));
/** A tie is first together. */
export const placeOf = (list, p) => 1 + list.filter((x) => x.votes > p.votes).length;
