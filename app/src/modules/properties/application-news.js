// The applicant's phone is told, and we see what they know (DR-2319, 0380).
import supabase from '../../lib/supabase.js';
import { fetchVapidPublicKey } from '../../lib/push-key.js';
import { pushSupported, vapidKeyToBytes } from '../../lib/push-subscribe.js';

const word = async (go) => {
  try {
    const { data, error } = await go();
    return error ? { ok: false, reason: error.message } : { ok: true, data };
  } catch (e) {
    return { ok: false, reason: e?.message || 'unreachable' };
  }
};
export const iLooked = (id, client = supabase) => word(() => client.rpc('i_looked_at_my_application', { p_application: id }));
export const whatTheyKnow = async (id, client = supabase) => {
  const r = await word(() => client.rpc('what_they_know', { p_application: id }));
  return r.ok ? { ok: true, knows: (Array.isArray(r.data) ? r.data[0] : r.data) || null } : r;
};

/** Can this phone be told at all? An iPhone cannot from a web page; put on the Home Screen, it forgets whose application this is. */
export function phoneCanBeTold(win = typeof window === 'undefined' ? undefined : window) {
  if (pushSupported(win)) return 'yes';
  return /iphone|ipad/i.test(win?.navigator?.userAgent || '') ? 'home-screen' : 'no';
}

const soon = (p, ms = 8000) => Promise.race([p, new Promise((_, stop) => setTimeout(() => stop(new Error('slow')), ms))]);
/** From a tap: this phone is told when the application moves. No account. */
const ABOUT_AN_APPLICATION = (id, phone) => ['tell_this_phone', { p_application: id, ...phone }];
export async function tellThisPhone(id, { win = window, client = supabase, key = fetchVapidPublicKey, about = ABOUT_AN_APPLICATION } = {}) {
  try {
    const vapid = await key();
    if (!vapid) return { ok: false, reason: 'not-ready' };
    const allowed = win.Notification.permission === 'granted' ? 'granted' : await win.Notification.requestPermission();
    if (allowed !== 'granted') return { ok: false, reason: 'not-allowed' };
    const reg = await soon(win.navigator.serviceWorker.ready);
    const sub =
      (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKeyToBytes(vapid) }));
    const { endpoint, keys } = sub.toJSON();
    const r = await word(() => client.rpc(...about(id, { p_endpoint: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth })));
    return r.ok && r.data ? { ok: true } : { ok: false, reason: 'not-saved' };
  } catch {
    return { ok: false, reason: 'not-ready' };
  }
}

const day = (iso) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
/** What they know, in a sentence, beside what is true. */
export function knowsLine(k, status, titles) {
  if (!k) return 'We cannot tell what they have seen.';
  const told = k.will_be_told ? ' Their phone is told when you mark it.' : ' Their phone is not set to be told, so text them after you mark it.';
  if (!k.last_looked) return `They have not opened their page yet.${told}`;
  const seen = titles[k.it_showed]?.title || k.it_showed;
  return k.it_showed === status
    ? `They know. They opened their page ${day(k.last_looked)} and it said “${seen}”.${told}`
    : `They do not know yet. When they last looked, ${day(k.last_looked)}, it said “${seen}”. It now says “${titles[status]?.title || status}”.${told}`;
}
