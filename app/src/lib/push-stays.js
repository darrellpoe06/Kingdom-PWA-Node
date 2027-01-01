// Once notifications are on, they stay on until the person turns them off (DR-2627).
// Darrell 2026-12-31: "I gotta turn the notifications back on every single time an update happens with the app."
// A phone can lose them three ways that are not the person's doing: the app's own repair let go of the worker, the browser swapped the
// address, or the saved row was lost. The person's yes is written on this phone, and each opening puts back what is missing. It never asks:
// with the phone's permission already given no question is shown, and without it nothing is done.
import { PUSH_TOPICS, enablePush, permissionState, vapidKeyToBytes } from './push-subscribe.js';

const KEY = 'poetech.push.yes';
const door = (reg) => {
  try {
    return new URL(reg.scope).pathname;
  } catch {
    return '/';
  }
};
const read = (win) => {
  try {
    return JSON.parse(win.localStorage.getItem(KEY) || '{}') || {};
  } catch {
    return {};
  }
};
const write = (win, all) => {
  try {
    win.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* this visit only */
  }
};
/** What this person said yes to in this app on this phone: { user, topics }, or null. */
export const yesFor = (reg, win = window) => read(win)[door(reg)] || null;
export function rememberYes(reg, user, topics, win = window) {
  const all = read(win);
  const had = all[door(reg)];
  // A second yes adds to the first: saying yes to messages never takes away the live service.
  const both = [...new Set([...(had?.user === user ? had.topics : []), ...topics])].filter((t) => PUSH_TOPICS.includes(t));
  write(win, { ...all, [door(reg)]: { user, topics: both } });
  return both;
}
export function forgetYes(reg, win = window) {
  const all = read(win);
  delete all[door(reg)];
  write(win, all);
}

/** This app's worker, however early the page asks. Null where there is none, never a wait without end. */
export function doorReady(win = window, ms = 12000) {
  if (win.__pwaReg) return Promise.resolve(win.__pwaReg);
  const sw = win.navigator?.serviceWorker;
  if (!sw?.ready) return Promise.resolve(null);
  return Promise.race([sw.ready, new Promise((go) => setTimeout(() => go(null), ms))]).then(
    (r) => win.__pwaReg || r || null,
    () => null
  );
}

const sameKey = (sub, vapid) => {
  const has = sub.options?.applicationServerKey;
  if (!has) return true; // the browser does not say: left alone
  const a = new Uint8Array(has);
  const b = vapidKeyToBytes(vapid);
  return a.length === b.length && a.every((x, i) => x === b[i]);
};

/** Put back what is missing. Returns what it found: 'on', 'put-back', or why it did nothing. */
export async function keepPushOn({ registration, supabase, vapidPublicKey, instanceId, userId, win = window }) {
  if (!registration?.pushManager || !vapidPublicKey || !userId || !instanceId) return 'not-ready';
  if (permissionState(win) !== 'granted') return 'not-allowed';
  let sub = await registration.pushManager.getSubscription();
  let yes = yesFor(registration, win);
  if (!yes) {
    if (!sub) return 'never-asked';
    // On from before this was kept: the row says what they chose, and it is written down now.
    const { data, error } = await supabase.from('push_subscriptions').select('topics, user_id').eq('endpoint', sub.endpoint).limit(1);
    if (error || !data?.length || data[0].user_id !== userId) return 'not-theirs';
    rememberYes(registration, userId, data[0].topics || PUSH_TOPICS, win);
    yes = yesFor(registration, win);
  }
  if (yes.user !== userId) return 'not-theirs'; // somebody else is signed in on this phone
  const had = !!sub;
  if (sub && !sameKey(sub, vapidPublicKey)) {
    await sub.unsubscribe();
    sub = null;
  }
  const out = await enablePush({ registration, supabase, vapidPublicKey, instanceId, userId, topics: yes.topics, win });
  return out.ok ? (had && sub ? 'on' : 'put-back') : out.reason;
}
