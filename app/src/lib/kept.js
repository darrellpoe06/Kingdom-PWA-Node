// kept: what this phone was last told, used when the network is slow or gone (DR-2452).
//
// Darrell 2026-12-27: with no internet the app does not let him work with what is already on the phone, and it should be
// quick with it. A question the church answers (who am I here, what may I open, what is on my list) is kept under the
// person who asked. With a good signal the live answer is used. When none comes in a moment, the kept one is.
//
//   A kept yes may open a page. A kept no never closes one.   A refusal by the server is obeyed, and forgets what was kept.
//   Signing out forgets all of it.                            Nothing is kept past 14 days.
//
// The database is still the wall: this opens no row that is not already on the phone. For reading only. Nothing here may
// feed a sync that writes or deletes, and nothing clinical, no vault and no bank record is kept.
const PRE = 'poetech.kept.v1:';
const DAYS = 14;
const MOST = 600000; // characters for one answer: a class or a bus list is far under it
/** How long the live answer has before the kept one is used. */
export const PATIENCE_MS = 1500;
export const KEPT_CHANGED = 'poetech:kept-changed';

let who = () => null;
/** supabase.js says whose phone this is, so this file needs nothing from it. */
export const keptFor = (reader) => {
  who = reader;
};
/** Whose phone this is just now, or null. */
export const whose = () => {
  try {
    return who() || null;
  } catch {
    return null;
  }
};
const slot = (name) => {
  const me = whose();
  return me ? `${PRE}${me}:${name}` : null;
};
const box = () => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
};

export function keep(name, value) {
  const at = slot(name);
  if (!at) return;
  try {
    const words = JSON.stringify({ at: Date.now(), value });
    if (words.length <= MOST) box().setItem(at, words);
    else box().removeItem(at);
  } catch {
    /* the phone is full or shut: the app works as it did before */
  }
}
/** { value, at } or null. */
export function kept(name, now = Date.now()) {
  const at = slot(name);
  if (!at) return null;
  try {
    const x = JSON.parse(box().getItem(at) || 'null');
    if (!x || !(x.at <= now + 60000)) return null;
    if (now - x.at > DAYS * 86400000) {
      box().removeItem(at);
      return null;
    }
    return x;
  } catch {
    return null;
  }
}
export function forget(name) {
  const at = slot(name);
  try {
    if (at) box().removeItem(at);
  } catch {
    /* nothing to forget */
  }
}
/** Everybody's, on this phone. Called at sign-out. */
export function forgetAllKept() {
  try {
    const ls = box();
    for (const k of Object.keys(ls)) if (k.startsWith(PRE)) ls.removeItem(k);
  } catch {
    /* nothing to forget */
  }
}

export const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
const tell = (name) => {
  try {
    window.dispatchEvent(new CustomEvent(KEPT_CHANGED, { detail: { name } }));
  } catch {
    /* no window */
  }
};

/**
 * Ask, and fall back on what was kept. `call` answers { ok: true, value } or { ok: false, reason }.
 * A kept answer comes back as { ok: true, value, kept: true, at }. When the live one lands later and says something
 * else, KEPT_CHANGED is told once, so the page can ask again.
 */
export async function askKept(name, call, { wait = PATIENCE_MS } = {}) {
  const had = kept(name);
  const yes = had && had.value !== null && had.value !== undefined && had.value !== false;
  let late = false;
  const live = Promise.resolve()
    .then(call)
    .then((r) => {
      if (r && r.ok) {
        const same = had && JSON.stringify(had.value) === JSON.stringify(r.value);
        keep(name, r.value ?? null);
        if (late && !same) tell(name);
      } else if (r && r.reason === 'refused') {
        forget(name);
        if (late) tell(name);
      }
      return r;
    });
  if (!yes) return live;
  const mine = () => {
    late = true;
    return { ok: true, value: had.value, kept: true, at: had.at };
  };
  if (offline()) {
    live.catch(() => {});
    return mine();
  }
  let timer;
  const first = await Promise.race([
    live.catch(() => null),
    new Promise((go) => {
      timer = setTimeout(() => go(undefined), wait);
    }),
  ]);
  clearTimeout(timer);
  if (first && (first.ok || first.reason === 'refused')) return first;
  return mine();
}

/** "today at 10:42 AM", "Sat, Dec 26 at 7:05 PM": when the phone was last told. */
export function asOf(at, now = new Date()) {
  const d = new Date(at);
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === now.toDateString()
    ? `today at ${time}`
    : `${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} at ${time}`;
}
export const keptWords = (at) => `No signal just now. This is what your phone last had, ${asOf(at)}. It catches up by itself.`;

/**
 * Who is signed in, without waiting on the network. The library's own answer waits to renew an expired sign-in, and on a
 * dead signal that is half a minute, then "nobody". The sign-in saved on the phone is used after a moment instead. The
 * library still gets the renewed one for its own requests (supabase.js), so nothing is sent with an old key.
 */
export async function sessionSoon(live, stored, { wait = 1200 } = {}) {
  const read = () => {
    try {
      return stored() || null;
    } catch {
      return null;
    }
  };
  const have = read();
  if (!have) return live();
  let timer;
  const first = await Promise.race([
    live().catch((error) => ({ data: { session: null }, error })),
    new Promise((go) => {
      timer = setTimeout(() => go(null), wait);
    }),
  ]);
  clearTimeout(timer);
  if (first && (first.data?.session || !first.error)) return first;
  const still = read(); // signed out while we waited: that is the answer
  return still ? { data: { session: still }, error: null } : first || { data: { session: null }, error: null };
}
