// =============================================================================
// arrivals-watch — the app-wide watcher behind the bell and the icon badge
// (DR-0728)
// =============================================================================
// One watcher, started once at boot (main.jsx), the way dm-notify's is. It
// holds the whole picture — unread messages from the DM watcher's event, the
// person's own lesson rows, the Governor's member queue, the person's own
// feedback notes — and on every change it:
//   1. sets the LAUNCHER badge and the "(N)" title badge to the COMBINED count
//      (before this, dm-notify set them to unread messages alone);
//   2. raises ARRIVALS_EVENT so the header bell shows the same number and list;
//   3. rings a local notification for a NEW non-message arrival while the app
//      is hidden and permission was already granted (never asked for here);
//   4. hears ARRIVALS_SEEN_EVENT from a screen that opened and marks that
//      kind seen for this account, on this device.
//
// Occurrence first, clock as the net (the dm-notify rule): the agent_inbox
// realtime stream is the trigger when healthy (migration 0246 adds the table
// to the publication); a 60 s heartbeat and a refetch on becoming visible are
// the net under a sick stream.
//
// The lesson modules carry the lesson catalog; they are imported HERE, after
// sign-in, so the boot chunk stays as light as it was.
import { CHOICE_EVENT, choiceOf, isQuietDay, keepChoice, loadChoice, ringsFor } from './arrival-choices.js';
import { supabase, onAuthChange } from './supabase.js';
import { applyAppBadge, applyTitleBadge } from './dm-notify.js';
import { DM_UNREAD_EVENT } from './notify-readiness.js';
import { jobArrivals } from './assigned-work.js';
import { homeName } from '../modules/properties/homes.js';
import { isReviewerStranger } from './reviewer-lens.js';
import {
  ARRIVALS_EVENT, ARRIVALS_SEEN_EVENT, lessonArrivals, queueArrivals, feedbackArrivals, messageArrival, applicationArrivals, questionArrivals, tenantFormArrivals, tenantWroteArrivals, graceArrivals, churchWordArrivals, newcomerArrivals, shopArrivals, claimArrivals, arrivalsAtDoor,
  combineArrivals, loadSeen, saveSeen, markSeen, unseenArrivals, arrivalCount, badgeText, ringableIds, newSince,
  arrivalNotification, arrivalLanding, catalogArrivals, catalogSince, serviceArrivals,
  markIdSeen, markIdsSeen, stillWaiting, peekArrivalOpened, clearArrivalOpened, loadRung, addRung,
} from './arrivals.js';

export const ARRIVALS_HEARTBEAT_MS = 60000;
/** The channel feed is read at most this often: /api/church-recent holds it ten minutes, so asking sooner only spends requests. */
export const SERVICES_REFRESH_MS = 10 * 60000;
/** A feed read that has not answered by now is dropped; the last picture stands. */
export const SERVICES_TIMEOUT_MS = 8000;

/**
 * Read the church channel's recordings through the same-origin relay. Returns
 * parseYoutubeFeed() entries, or null when the read failed or timed out (the
 * caller keeps what it had; a failed read never empties the bell).
 */
export async function fetchChannelServices({ fetchImpl, channelId, parse, timeoutMs = SERVICES_TIMEOUT_MS } = {}) {
  if (typeof fetchImpl !== 'function' || !/^UC[A-Za-z0-9_-]{22}$/.test(String(channelId || ''))) return null;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs) : null;
  try {
    const res = await fetchImpl(`/api/church-recent?channel=${encodeURIComponent(channelId)}`, ctl ? { signal: ctl.signal } : undefined);
    if (!res || !res.ok) return null;
    const xml = await res.text();
    const videos = parse(xml, 15);
    return Array.isArray(videos) && videos.length ? videos : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** The latest picture, for a bell that mounts after the first event. */
export function currentArrivals(win = typeof window !== 'undefined' ? window : undefined) {
  const s = win && win.__ptArrivals;
  return s && typeof s === 'object' ? s : { count: 0, items: [], all: [] };
}

/** Show a local notification through the registration (so a tap lands by the
 *  door's own worker, DR-0444), else the bare Notification. Never throws. */
export async function showArrivalNotification(win, item, { registration } = {}) {
  const words = arrivalNotification(item);
  if (!words) return 'none';
  const url = arrivalLanding({ pathname: win.location?.pathname, search: win.location?.search, item }) || win.location?.pathname || '/';
  const reg = registration || win.__pwaReg;
  try {
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(words.title, { body: words.body, tag: words.tag, data: { url } });
      return 'registration';
    }
    if (win.Notification) {
      const n = new win.Notification(words.title, { body: words.body, tag: words.tag });
      n.onclick = () => { try { win.focus(); win.location.assign(url); } catch { /* noop */ } };
      return 'window';
    }
  } catch { /* a notification that cannot show must never break the app */ }
  return 'none';
}

/**
 * Take looked-at notifications out of the phone's own shade (DR-2378). A swipe should
 * not be needed for something already read here. At zero everything of this app's goes;
 * otherwise only the ones whose arrival is seen, and messages stay until they are read.
 */
export async function clearShade(win, { seenIds = [], count = 0, messages = 0 } = {}) {
  try {
    const reg = win.__pwaReg;
    if (!reg || typeof reg.getNotifications !== 'function') return 0;
    const seen = new Set(seenIds);
    let closed = 0;
    for (const n of await reg.getNotifications()) {
      const isMessage = /[?&]view=messages/.test(String((n.data && n.data.url) || '')) || n.tag === 'poetech-dm';
      const done = isMessage ? messages === 0 : count === 0 || seen.has(String(n.tag || '').replace(/^poetech-arrival:/, ''));
      if (done) {
        n.close();
        closed += 1;
      }
    }
    return closed;
  } catch {
    return 0;
  }
}

/** Should a local notification ring for `added` items? Hidden + granted only. */
export function ringDecision(added, { hidden = false, permission = 'denied', primed = false } = {}) {
  return primed && Array.isArray(added) && added.length > 0 && hidden && permission === 'granted';
}

const defaultLoaders = {
  lessons: async () => (await import('./lesson-inbox.js')).fetchMyLessons,
  queue: async () => (await import('./member-lesson-review.js')).fetchMemberLessonQueue,
  feedback: async () => (await import('./feedback-sync.js')).fetchMyFeedback,
  // The catalog of every lesson and the day it landed (lesson-dates.json, CI
  // re-derived from git): new lessons ring whether or not a row names them.
  catalog: async () => (await import('./lesson-dates.js')).datedLessons,
  // The church channel's own recordings (the feed the Past sermons tab plays
  // from): a new service rings for every signed-in person.
  // The work orders sent to a 1099 worker (DR-1594); [] for everyone else.
  jobs: async () => (await import('./assigned-work.js')).loadMyAssignedWork,
  // Applications to rent (DR-2214); the database returns none to anyone but the landlord's own people.
  applications: async () => (await import('../modules/properties/applications-cloud.js')).whoIsWaiting,
  homes: async (client) => {
    try {
      const { data } = await client.from('rentals').select('id, display_name, address, unit');
      return Object.fromEntries((data || []).map((r) => [r.id, homeName(r)]));
    } catch {
      return {};
    }
  },
  // The form a current tenant fills in (0358); read by the landlord's own people alone.
  tenantForms: async () => (await import('../modules/properties/tenant-form-cloud.js')).loadTenantForms,
  // Homes where the tenant had the last word (0518); none for anyone but the ones who hear that home.
  tenantsWrote: async () => async (client) => client.rpc('tenants_waiting'),
  // Help asked for with a conversation (DR-2328): the office's and one's own; [] for everyone else.
  graceHelp: async () => (await import('./with-grace.js')).loadHelp,
  churchWords: async () => (await import('./church-word.js')).wordsNow,
  newcomers: async () => (await import('./church-newcomers.js')).loadNewcomers,
  shop: async () => (await import('./shop-requests.js')).loadShopWaiting,
  claims: async () => async () => {
    const r = await (await import('./family-invite.js')).listPendingClaims();
    return r.ok ? r.claims : null;
  },
  services: async () => {
    const [{ parseYoutubeFeed }, { COLG_DEFAULT_CHURCH }] = await Promise.all([import('./youtube-feed.js'), import('./default-church.js')]);
    return (fetchImpl) => fetchChannelServices({ fetchImpl, channelId: COLG_DEFAULT_CHURCH.youtubeChannelId, parse: parseYoutubeFeed });
  },
};

/**
 * What a person with no invite may be told: the public lesson catalog and the church
 * channel. EVERY other loader reads the signed-in person's own rows, so under the "as a
 * new user" lens it answers nothing. An allow-list: a loader added later is hidden
 * until it is named here (DR-2504).
 */
const PUBLIC_LOADERS = Object.freeze(['catalog', 'services']);
export const strangerLoaders = (loaders) => Object.fromEntries(Object.entries(loaders).map(([k, load]) => [k, PUBLIC_LOADERS.includes(k) ? load : async () => async () => null]));

/**
 * Start the watcher. Safe anywhere: no-ops without a window, follows sign-in
 * and sign-out, returns a stop function. `deps` are injected for tests.
 */
export function startArrivalsWatch(win = typeof window !== 'undefined' ? window : undefined, deps = {}) {
  if (!win) return () => {};
  const client = deps.supabase || supabase;
  // Entering, leaving or switching the lens reloads the page, so one read at the start holds.
  const stranger = isReviewerStranger(win.localStorage);
  const every = { ...defaultLoaders, ...(deps.loaders || {}) };
  const loaders = stranger ? strangerLoaders(every) : every;
  const subscribeAuth = deps.onAuthChange || onAuthChange;
  let stop = null;

  const publish = (state, loaded = true) => {
    const all = combineArrivals(state.parts);
    // What this person chose to ring is what counts; the rest is new too, and waits in the list (DR-2387).
    const unseen = unseenArrivals(all, state.seen);
    const items = unseen.filter((it) => ringsFor(it, state.choice));
    const at = arrivalsAtDoor(items, win.location);
    const count = arrivalCount(at.here, state.seen);
    applyTitleBadge(win.document, badgeText(count));
    applyAppBadge(win.navigator, count);
    const waiting = arrivalsAtDoor(stillWaiting(all, state.seen), win.location);
    const quietNew = arrivalsAtDoor(unseen.filter((it) => !ringsFor(it, state.choice)), win.location).here;
    const listed = new Set([...unseen, ...stillWaiting(all, state.seen)].map((it) => it.id));
    const looked = arrivalsAtDoor(all.filter((it) => !listed.has(it.id)), win.location).here;
    const snapshot = { count, items: at.here, waiting: waiting.here, looked, quiet: quietNew, choice: state.choice, quietDay: isQuietDay(state.choice), rentals: at.rentals + waiting.rentals, all, uid: state.uid };
    if (loaded) clearShade(win, { seenIds: state.seen.ids, count: count + at.rentals, messages: Number(state.parts.message?.count) || 0 });
    win.__ptArrivals = snapshot;
    try {
      win.dispatchEvent(new win.CustomEvent(ARRIVALS_EVENT, { detail: snapshot }));
    } catch { /* a page without CustomEvent still has the badge above */ }
    // Ring for what is new since the last publish, only once the first read
    // has landed (a cold boot must not announce everything already waiting),
    // and never for an arrival this device already rang (NOTIFIED ONCE,
    // arrivals.js loadRung): a swipe marks nothing seen, so without this the
    // same arrival rang again after every restart of the watcher.
    const rung = new Set(state.rung);
    const added = newSince(items, state.known).filter((it) => !rung.has(it.id));
    if (!isQuietDay(state.choice) && ringDecision(added, {
      hidden: win.document?.visibilityState === 'hidden',
      permission: (win.Notification && win.Notification.permission) || 'denied',
      primed: state.primed,
    })) {
      const ringing = added.slice(0, 3);
      for (const it of ringing) showArrivalNotification(win, it);
      state.rung = addRung(win.localStorage, state.uid, state.rung, ringing.map((it) => it.id));
    }
    state.known = ringableIds(items);
    // PRIMED ONLY BY A REAL READ. The first publish below runs before any row
    // has been read (only the message part may be known), so it must not prime:
    // priming there made the first read count everything already waiting as
    // new, and rang it.
    if (loaded) state.primed = true;
  };

  const start = (session) => {
    const uid = session.user.id;
    const state = {
      uid,
      seen: loadSeen(win.localStorage, uid),
      parts: { message: null, lessons: [], queue: [], feedback: [], catalog: [], services: [], jobs: [], applications: [], questions: [], tenantForms: [] },
      servicesAt: 0,
      since: catalogSince(win.localStorage, uid),
      known: [],
      primed: false,
      rung: loadRung(win.localStorage, uid),
      owner: false,
      loaded: false,
      early: [],
      homes: {},
      choice: deps.choice || loadChoice(win.localStorage, uid),
    };
    let cancelled = false;
    let timer = null;
    let channel = null;

    // This device's marks go to the person's own row, and the other devices' come back.
    const looked = async (ids) => {
      try {
        const { data, error } = await client.rpc('arrivals_look', { p_ids: ids });
        if (cancelled || error || !Array.isArray(data) || data.every((id) => state.seen.ids.includes(id))) return;
        state.seen = markIdsSeen(state.seen, data);
        saveSeen(win.localStorage, uid, state.seen);
        if (state.loaded) publish(state);
      } catch { /* the marks on this device stand */ }
    };
    // The person's own choice, the same on every device. Changed here, it is used at once and
    // sent; the first time, the start itself is kept, so the server's own push agrees with it.
    const agree = async (args) => {
      try {
        const { data, error } = await client.rpc('my_rings', args);
        if (cancelled || error) return;
        if (!data) {
          if (!args.p_rings) await agree({ p_rings: state.choice.rings, p_quiet: state.choice.quiet });
          return;
        }
        state.choice = choiceOf(data);
        keepChoice(win.localStorage, uid, state.choice);
        publish(state, state.loaded);
      } catch { /* the choice on this device stands */ }
    };
    const onChoice = (e) => {
      const d = e && e.detail;
      if (!d) return;
      state.choice = choiceOf(d);
      keepChoice(win.localStorage, uid, state.choice);
      publish(state, state.loaded);
      agree({ p_rings: state.choice.rings, p_quiet: state.choice.quiet });
    };
    const onUnread = (e) => {
      if (stranger) return; // his own messages are not a new person's
      const d = (e && e.detail) || {};
      state.parts.message = messageArrival({ count: d.next, newest: d.newest });
      publish(state, state.loaded);
    };
    const onSeen = (e) => {
      const kinds = (e && e.detail && e.detail.kinds) || [];
      state.seen = markIdsSeen(markSeen(state.seen, combineArrivals(state.parts), kinds), e && e.detail && e.detail.ids);
      // A tap reloads the page, so the screen that opens speaks before the rows are read.
      // That word was lost and the number stayed (Darrell, 2026-12-25: "it keeps them at
      // 65... why?!"). It is kept, and used when the rows arrive.
      if (!state.loaded) state.early = [...state.early, ...kinds];
      looked(state.seen.ids);
      saveSeen(win.localStorage, uid, state.seen);
      publish(state);
    };
    win.addEventListener(DM_UNREAD_EVENT, onUnread);
    win.addEventListener(ARRIVALS_SEEN_EVENT, onSeen);
    win.addEventListener(CHOICE_EVENT, onChoice);
    agree({});

    const refresh = async () => {
      await Promise.race([looked(state.seen.ids), new Promise((go) => { setTimeout(go, 3000); })]);
      // Side by side and begun at once, so one more thing to look at is not one more wait before the number shows.
      const sides = Promise.all([
        ['graceHelp', loaders.graceHelp, (h) => graceArrivals(h, uid)],
        ...(loaders.churchWords ? [['churchWords', loaders.churchWords, churchWordArrivals]] : []),
        ['newcomers', loaders.newcomers, newcomerArrivals],
        ['shop', loaders.shop, shopArrivals],
        ['claims', loaders.claims, claimArrivals],
      ].map(async ([part, load, told]) => {
        try {
          const got = await (await load())(client);
          if (!cancelled && got) state.parts[part] = told(got);
        } catch { /* the last picture stands */ }
      }));
      // The catalog first, on its own: no network, so a failed row read below
      // never hides a new lesson.
      try {
        const datedLessons = await loaders.catalog();
        if (!cancelled) state.parts.catalog = catalogArrivals(datedLessons(), { since: state.since });
      } catch { /* the last catalog picture stands */ }
      // The church channel, at most once per SERVICES_REFRESH_MS, with its own
      // timeout: a slow or failed feed never holds up or empties the rest.
      const now = Date.now();
      if (now - state.servicesAt >= SERVICES_REFRESH_MS) {
        state.servicesAt = now;
        try {
          const readServices = await loaders.services();
          const videos = await readServices(typeof win.fetch === 'function' ? win.fetch.bind(win) : undefined);
          if (!cancelled && videos) state.parts.services = serviceArrivals(videos, { since: state.since });
        } catch { /* the last channel picture stands */ }
      }
      // A work order sent to me, on its own: a failed read keeps the last list.
      try {
        const loadJobs = await loaders.jobs();
        const j = await loadJobs(client);
        if (!cancelled && j && j.ok) state.parts.jobs = jobArrivals(j.jobs);
      } catch { /* the last job picture stands */ }
      // An application to rent, on its own for the same reason.
      try {
        const loadApps = await loaders.applications();
        const a = await loadApps(client);
        if (!cancelled && a && a.ok) {
          // The home's name, asked for only when somebody is waiting and it is not known yet.
          if (a.applications.some((r) => ['submitted', 'waitlisted'].includes(r.status) && !r.imported_from && r.rental_id && !state.homes[r.rental_id]) || a.questions?.some((r) => r.rental_id && !state.homes[r.rental_id])) state.homes = { ...state.homes, ...(await loaders.homes(client)) };
          state.parts.applications = applicationArrivals(a.applications, state.homes);
          if (a.questions) state.parts.questions = questionArrivals(a.questions, state.homes); // a failed read keeps the last picture (DR-2582)
        }
      } catch { /* the last application picture stands */ }
      try {
        const fetchMyLessons = await loaders.lessons();
        const res = await fetchMyLessons({ supabase: client });
        if (cancelled) return;
        if (res && res.ok) {
          state.owner = !!res.owner;
          state.parts.lessons = lessonArrivals(res.items, { owner: state.owner });
          if (state.owner) {
            const fetchQueue = await loaders.queue();
            const q = await fetchQueue({ supabase: client });
            if (!cancelled && q && q.ok) state.parts.queue = queueArrivals(q.rows);
          }
        }
        const fetchMyFeedback = await loaders.feedback();
        const fb = await fetchMyFeedback(client);
        if (!cancelled && fb && fb.ok) state.parts.feedback = feedbackArrivals(fb.items);
      } catch { /* a read that fails leaves the last picture standing */ }
      try {
        const f = await (await loaders.tenantForms())(client);
        // A tenant reads back their own form; only somebody else's is news.
        if (!cancelled && f && f.ok) state.parts.tenantForms = tenantFormArrivals(f.requests.filter((q) => q.requested_by !== uid), state.homes);
      } catch { /* the last picture of the forms stands */ }
      try {
        const w = await (await loaders.tenantsWrote())(client);
        if (!cancelled && w && !w.error) state.parts.tenantsWrote = tenantWroteArrivals(w.data);
      } catch { /* the last picture stands */ }
      // What is read already is shown now; it does not prime the ringer, so nothing rings twice when the rest comes.
      if (!cancelled) {
        if (state.early.length) state.seen = markSeen(state.seen, combineArrivals(state.parts), state.early);
        publish(state, false);
      }
      await sides;
      // The arrival the person tapped before this page loaded (arrivals.js,
      // OPENED_KEY): marked seen once this watcher holds it, then forgotten.
      const opened = peekArrivalOpened(win.sessionStorage);
      if (!cancelled && opened && combineArrivals(state.parts).some((it) => it.id === opened)) {
        state.seen = markIdSeen(state.seen, opened);
        saveSeen(win.localStorage, uid, state.seen);
        clearArrivalOpened(win.sessionStorage);
      }
      if (!cancelled) {
        if (state.early.length) {
          state.seen = markSeen(state.seen, combineArrivals(state.parts), state.early);
          saveSeen(win.localStorage, uid, state.seen);
          state.early = [];
          looked(state.seen.ids);
        }
        state.loaded = true;
        publish(state);
      }
    };
    // Publish the message part at once (the DM watcher may already have fired),
    // then read the rest. Not a read: it does not prime the ringer.
    publish(state, false);
    refresh();
    try {
      channel = client
        .channel('arrivals-agent_inbox')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'agent_inbox' }, () => { refresh(); })
        // Somebody applied, or a tenant sent their form (0361): heard as it lands.
        .on('postgres_changes', { event: '*', schema: 'public', table: 'rental_applications' }, () => { refresh(); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tenant_portal_requests' }, () => { refresh(); })
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tenant_messages' }, () => { refresh(); })
        .subscribe();
    } catch { channel = null; }
    timer = setInterval(() => { refresh(); }, ARRIVALS_HEARTBEAT_MS);
    const onVisible = () => { if (win.document?.visibilityState === 'visible') refresh(); };
    win.document?.addEventListener?.('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      win.removeEventListener(DM_UNREAD_EVENT, onUnread);
      win.removeEventListener(ARRIVALS_SEEN_EVENT, onSeen);
      win.removeEventListener(CHOICE_EVENT, onChoice);
      win.document?.removeEventListener?.('visibilitychange', onVisible);
      if (timer) clearInterval(timer);
      if (channel) { try { client.removeChannel(channel); } catch { /* noop */ } }
    };
  };

  let watchingUid = null;
  const offAuth = subscribeAuth((session) => {
    // THE SAME ACCOUNT IS NOT A NEW START. onAuthChange passes every event with
    // a session through, the hourly TOKEN_REFRESHED included; restarting the
    // watcher on each one threw away what it knew and rang again. Only a real
    // change of account (or a sign-out) restarts it.
    if (stop && session && session.user && session.user.id === watchingUid) return;
    if (stop) { try { stop(); } catch { /* noop */ } stop = null; }
    watchingUid = null;
    if (!session || !session.user) {
      applyTitleBadge(win.document, '');
      applyAppBadge(win.navigator, 0);
      win.__ptArrivals = { count: 0, items: [], all: [], uid: null };
      try { win.dispatchEvent(new win.CustomEvent(ARRIVALS_EVENT, { detail: win.__ptArrivals })); } catch { /* noop */ }
      return;
    }
    stop = start(session);
    watchingUid = session.user.id;
  });
  return () => { if (stop) stop(); if (typeof offAuth === 'function') offAuth(); };
}
