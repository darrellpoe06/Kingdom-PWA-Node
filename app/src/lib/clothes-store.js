// The clothing store with no prices (DR-2610, 0479): the church chooses first, then the community. The database decides who sees a thing,
// keeps it for whoever chose it, and never says who gave it.
import { supabase } from './supabase.js';
import { churchInstanceId } from './church-instance.js';
import { lookAt } from './clothes-ministry.js';
import { ringFor } from './ministry-join.js';

export { lookAt };
const ask = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? null : data;
  } catch {
    return null;
  }
};
/** { things, chosen }: what may be chosen, and what I chose. Null when the store could not be read. */
export async function readStore() {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return null;
  const [things, chosen] = await Promise.all([ask('clothes_store', { p_instance: church }), ask('clothes_i_chose', { p_instance: church })]);
  return Array.isArray(things) ? { things, chosen: Array.isArray(chosen) ? chosen : [] } : null;
}
/** "I would like this." The ministry and the giver are told. { ok } | { why } */
export async function want(id, many = 1) {
  const r = (await ask('clothes_want', { p_gift: id, p_many: many })) || { why: 'not-saved' };
  if (r.id) ringFor('clothes-chosen', r.id);
  return r.id ? { ok: true } : { why: r.why };
}
export async function letGo(id) {
  const ok = (await ask('clothes_let_go', { p_take: id })) === true;
  if (ok) ringFor('clothes-chosen', id); // whoever chose it hears, when it was not them who let go
  return { ok, why: ok ? '' : 'moved' };
}
export const handed = async (id) => {
  const ok = (await ask('clothes_handed', { p_take: id })) === true;
  return { ok, why: ok ? '' : 'moved' };
};
export const openNow = async (gift) => {
  const ok = (await ask('clothes_open_now', { p_gift: gift })) === true;
  return { ok, why: ok ? '' : 'moved' };
};
/** The church decides where a thing goes: 'church-first' | 'community' | 'ministry' (0494). A thing on the shelf, or a gift on its way. */
export const showIt = async ({ thing = null, gift = null }, how) => {
  const ok = (await ask('clothes_show', { p_thing: thing, p_gift: gift, p_how: how })) === true;
  return { ok, why: ok ? '' : 'moved' };
};
export const GOES = Object.freeze({
  'church-first': 'In the store, our church first',
  community: 'In the store, for everybody',
  ministry: 'Not in the store. We give it away',
});
/** For whoever runs the ministry: { takes, firsts }. Empty for anybody else. */
export async function readChosen(church) {
  const r = await ask('clothes_chosen', { p_instance: church });
  return { takes: r?.takes || [], firsts: r?.firsts || [] };
}

export const WHY = Object.freeze({
  gone: 'Somebody just chose the last one. The store is up to date now.',
  yours: 'That one is yours. You are giving it.',
  already: 'You already chose this one. It is under What you chose.',
  many: 'You have ten waiting for you. Pick those up first, then choose more.',
  moved: 'Somebody already took care of that one. The list is up to date now.',
  'not-saved': 'That did not go through. Please try again.',
});
/** Pure. What a person is looking for, by who it is for and by a word or a size. */
export function lookFor(things, { who = 'all', words = '', color = '' } = {}) {
  const w = words.toLowerCase().split(/\s+/).filter(Boolean);
  return things.filter(
    (t) =>
      (who === 'all' || t.who_for === who || t.who_for === 'anyone') &&
      (!color || (t.colors || []).includes(color)) &&
      w.every((x) => `${(t.colors || []).join(' ')} ${t.what} size ${t.size}`.toLowerCase().includes(x))
  );
}
/** Pure. Where something I chose is, in words. */
export const whereMineIs = (k) =>
  ({
    'has-it': 'You have it.',
    gone: 'It is not there after all. We are sorry. Please look for another.',
  })[k.status] || (k.here ? 'It is at the church, kept for you. Ask at the clothes table.' : 'It is kept for you. It is not at the church yet.');
