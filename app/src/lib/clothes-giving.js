// Give clothes from the app (DR-2608, 0477): a person says what they are giving, with pictures; whoever runs the clothes ministry says it
// came; and only then is it on the shelf. The giver sees how many of theirs have gone to somebody, and never who.
import { supabase } from './supabase.js';
import { churchInstanceId } from './church-instance.js';
import { compressImageToFile } from './image.js';
import { BUCKET, lookAt } from './clothes-ministry.js';
import { ringFor } from './ministry-join.js';

export { lookAt };
export const SHOWN = Object.freeze({ 'church-first': 'Our church first, then the community', ministry: 'The clothes ministry only, to give to the community' });
export const HOW = Object.freeze({ dropped_off: 'I will bring it', picked_up: 'Please pick it up' });
const ask = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, why: error.message || '' } : { ok: true, data };
  } catch {
    return { ok: false, why: 'offline' };
  }
};
/** Pictures go up first, made small, with the place and time a phone writes in them left out. If one does not go, nothing is offered.
 *  `gift.later`: kept for the giver, who sends everything together when they know the day. */
export async function offerClothes(gift, files = [], onStep = () => {}) {
  const church = await churchInstanceId().catch(() => null);
  const who = (await supabase.auth.getSession().catch(() => null))?.data?.session?.user?.id;
  if (!church || !who) return { ok: false, why: who ? 'offline' : 'signed-out' };
  const shelf = supabase.storage.from(BUCKET);
  const pictures = [];
  const clear = () => (pictures.length ? shelf.remove(pictures).catch(() => null) : null);
  for (const f of files) {
    onStep(pictures.length + 1, files.length);
    const path = `${church}/gifts/${who}/${crypto.randomUUID()}.jpg`;
    try {
      const { error } = await shelf.upload(path, await compressImageToFile(f, 1280, 0.75), { contentType: 'image/jpeg' });
      if (error) throw error;
    } catch {
      await clear();
      return { ok: false, why: 'picture' };
    }
    pictures.push(path);
  }
  const r = await ask('clothes_offer', { p_instance: church, p_gift: { ...gift, pictures } });
  if (r.ok && r.data) {
    if (!gift.later) ringFor('clothes', r.data);
  } else await clear();
  return r;
}
/** Send everything I put in and was keeping, with one day, one time and one place (0494). */
export async function sendReady(ids, plan) {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return { ok: false, why: 'offline' };
  const r = await ask('clothes_send', { p_instance: church, p_gifts: ids, p_plan: plan });
  if (r.ok && r.data) ringFor('clothes', r.data);
  return r.ok && !r.data ? { ok: false, why: 'answered' } : r;
}
export const AT_CHURCH = 'The church';
/** Pure. What a plan starts with: today, the next full hour, at the church. From 8 at night it is tomorrow at 10. Every part can be changed. */
export function startPlan(now = new Date()) {
  const at = (d) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(d)
      .reduce((o, x) => ({ ...o, [x.type]: x.value }), {});
  const t = at(now);
  const day = `${t.year}-${t.month}-${t.day}`;
  const hour = Number(t.hour);
  if (hour < 8) return { day, clock: '09:00', where: AT_CHURCH };
  if (hour < 20) return { day, clock: `${String(hour + 1).padStart(2, '0')}:00`, where: AT_CHURCH };
  const next = new Date(`${day}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return { day: next.toISOString().slice(0, 10), clock: '10:00', where: AT_CHURCH };
}
/** What I have given, newest first; null when it could not be read. */
export async function myGifts() {
  const church = await churchInstanceId().catch(() => null);
  const r = church ? await ask('clothes_i_gave', { p_instance: church }) : { ok: false };
  return r.ok && Array.isArray(r.data) ? r.data : null;
}
export async function takeGiftBack(g) {
  const r = await ask('clothes_gift_back', { p_gift: g.id });
  if (r.data !== true) return false;
  ringFor('clothes-chosen', g.id); // anybody who had chosen it
  if (g.pictures?.length)
    await supabase.storage
      .from(BUCKET)
      .remove(g.pictures)
      .catch(() => null);
  return true;
}
/** It came, and this many; or the ministry cannot use it. The giver is told. */
export async function answerGift(id, answer, many, note) {
  const r = await ask('clothes_gift_answer', { p_gift: id, p_answer: answer, p_many: many, p_note: note });
  if (r.ok && r.data === true) {
    ringFor('clothes', id);
    ringFor('clothes-chosen', id); // anybody it did not come for
  }
  return r.ok && r.data !== true ? { ok: false, why: 'answered' } : r;
}
/** The day, time and place, from either side. The other side is asked, and asked again if it changes (DR-2617). */
export async function setMeet(id, { day, clock, where = '' }) {
  const r = await ask('clothes_meet', { p_gift: id, p_day: day, p_clock: clock, p_where: where });
  if (r.ok && r.data === true) ringFor('clothes', id);
  return r.ok && r.data !== true ? { ok: false, why: 'pickup' } : r;
}
/** "That works", to the very time on the screen. */
export async function sayItWorks(g) {
  const r = await ask('clothes_meet_ok', { p_gift: g.id, p_at: g.pickup_at });
  if (r.ok && r.data === true) ringFor('clothes', g.id);
  return r.ok && r.data !== true ? { ok: false, why: 'plan-moved' } : r;
}
/** Who I write to about what I am giving or chose: { church, people: [{ id, name }] }. */
export async function whoToWrite() {
  const church = await churchInstanceId().catch(() => null);
  const r = church ? await ask('clothes_people_to_write', { p_instance: church }) : { ok: false };
  return { church, people: r.ok && Array.isArray(r.data) ? r.data : [] };
}
/** Pure. 'Saturday, January 9 at 2:00 PM' on the church's own clock. */
export const pickupWords = (at) => {
  const on = (o) => new Date(at).toLocaleString('en-US', { timeZone: 'America/Chicago', ...o });
  return `${on({ weekday: 'long', month: 'long', day: 'numeric' })} at ${on({ hour: 'numeric', minute: '2-digit' })}`;
};
/** Pure. The plan for one gift. `mine` is the giver looking; `other` is the side across from whoever is looking. */
export function planWords(g, { mine = true, other = 'the clothes ministry' } = {}) {
  const we = g.how === 'picked_up' ? 'Pickup' : 'Drop-off';
  if (!g.pickup_at) return g.meet_where ? `${we}: ${g.meet_where}. No day yet.` : `No day yet for the ${we.toLowerCase()}.`;
  const plan = `${we}: ${pickupWords(g.pickup_at)}${g.meet_where ? `, ${g.meet_where}` : ''}.`;
  if (g.meet_ok_at) return `${plan} You both said yes.`;
  if (g.mine_to_say) return `${plan} ${mine ? 'The clothes ministry' : other} asked for this. Does it work for you?`;
  return `${plan} Waiting for ${other} to say that works.`;
}
/** Pure. Where a gift stands, in words for the person who gave it. */
export function whereItIs(g) {
  if (g.status === 'ready') return 'Kept here for you. The clothes ministry does not see it until you send it.';
  if (g.status === 'offered' && g.chosen > 0)
    return `Somebody chose ${g.how_many > 1 ? `${g.chosen} of them` : 'it'}. Please ${g.how === 'picked_up' ? 'have it ready for us' : 'bring it to the church'}.`;
  if (g.status === 'offered') return 'Waiting for the clothes ministry to say it came.';
  if (g.status === 'not-this') return 'The clothes ministry could not use this one.';
  if (g.came === null || g.came === undefined) return 'It came. Thank you.';
  const came = g.came === g.how_many ? 'It came. Thank you.' : `${g.came} of ${g.how_many} came. Thank you.`;
  return g.went > 0
    ? `${came} ${g.went === g.came ? 'All of it' : g.went} ${g.went === 1 && g.came > 1 ? 'has' : g.went === g.came ? 'has' : 'have'} gone to somebody who needed it.`
    : came;
}
export const whyNot = (why = '') =>
  ({
    picture: 'The picture did not go through, so nothing was sent. Try again, or send it without the picture.',
    'signed-out': 'Sign in first, so the clothes ministry can thank you.',
    pickup: 'Choose a day and a time that have not passed.',
    'plan-moved': 'That time changed while you were looking. Look at it again.',
    answered: 'Somebody already answered this one.',
    many: 'That is a lot for one day. Send the rest tomorrow, or call the church office.',
  })[why] || 'That did not go through. Nothing was lost on this screen. Please try again.';
