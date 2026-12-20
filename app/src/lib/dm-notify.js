// =============================================================================
// dm-notify — new-message awareness beyond the Messages tab (2026-08-22)
// =============================================================================
// Darrell: "do the users get notifications?" Measured: they did not — the only
// signal was the unread badge inside the Messages tab itself. This module is
// the first layer of the cure, everything the BROWSER can do without a push
// server: a "(N)" unread badge on the tab title, and a real browser
// Notification when a message arrives while the app is off-screen (permission
// asked only on a user gesture). It degrades honestly where Notification does
// not exist.
//
// THE SECOND LAYER SHIPPED (DR-0334 / DR-0336) and this header no longer
// claims otherwise: true Web Push with the app fully closed — a
// service-worker `push` handler, RFC 8291 crypto, a same-origin sender, and a
// VAPID pair installed from a workflow — is live. What was NOT true until
// 2026-09-17 is that anyone could find it: measured against the live database,
// `push_subscriptions` held ZERO rows and `push_sends` zero attempts, because
// the only control that subscribes a device sat part-way down the Messages
// tab. See lib/notify-readiness.js + components/AppAlerts.jsx for the door.
//
// Occurrence-first here too: the underlying subscription's realtime stream is
// the trigger when healthy; a slow hidden-tab heartbeat (60s) is the net so a
// sick stream can't silence the doorbell entirely.

import { onAuthChange } from './supabase.js';
import { subscribeDirectMessages, unreadDmCount } from './direct-messages-sync.js';
import { DM_UNREAD_EVENT, newestUnreadFrom } from './notify-readiness.js';

const HIDDEN_HEARTBEAT_MS = 60000;

// Pure: should a Notification fire, and what does the title badge read?
// notify only when the unread count GREW while the app is hidden and the
// reader has granted permission — never on shrink, never while they watch.
export function notifyDecision(prevUnread, nextUnread, { hidden = false, permission = 'denied' } = {}) {
  return {
    notify: nextUnread > prevUnread && hidden && permission === 'granted',
    titleBadge: nextUnread > 0 ? `(${nextUnread}) ` : '',
  };
}

// The number on the APP ICON (Badging API). Darrell, 2026-09-09: notifications
// must show "on the app and in the notification list" — the launcher badge is
// the on-the-app half. Installed PWAs on Android and desktop honour it; a
// browser without it is a no-op, never a fault. Pure over the injected
// navigator so it is testable: a count sets, zero clears.
//
// WHO CALLS IT CHANGED (DR-0728, 2026-10-01). This watcher used to set the
// icon and title badges itself, to the unread-MESSAGE count alone, so a lesson
// that finished building or went live never moved the number. The badges are
// now set in ONE place, lib/arrivals-watch.js, from the COMBINED count of every
// kind of arrival; this watcher only raises DM_UNREAD_EVENT, which that
// watcher folds in. Two writers of one badge would fight.
export function applyAppBadge(nav, count) {
  if (!nav || typeof nav.setAppBadge !== 'function') return 'unsupported';
  const n = Number(count) > 0 ? Math.floor(Number(count)) : 0;
  try {
    const p = n > 0 ? nav.setAppBadge(n) : (typeof nav.clearAppBadge === 'function' ? nav.clearAppBadge() : nav.setAppBadge(0));
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch { /* a launcher that cannot badge is not a fault */ }
  return n > 0 ? 'set' : 'cleared';
}

// Prefix the document title with the badge, restoring the clean base title
// when the badge clears. Idempotent; remembers the base on first touch.
export function applyTitleBadge(doc, badge) {
  if (!doc) return;
  if (doc.__ptBaseTitle == null) doc.__ptBaseTitle = String(doc.title || '').replace(/^\(\d+\) /, '');
  doc.title = `${badge}${doc.__ptBaseTitle}`;
}

// Start the app-wide watcher. Safe anywhere: no-ops without a window, follows
// sign-in/sign-out, and returns a stop function.
export function startDmNotifications(win = typeof window !== 'undefined' ? window : undefined) {
  if (!win) return () => {};
  let stopSub = null;
  let hiddenTimer = null;
  let prev = 0;
  const teardown = () => {
    if (stopSub) { try { stopSub(); } catch { /* noop */ } stopSub = null; }
    if (hiddenTimer) { clearInterval(hiddenTimer); hiddenTimer = null; }
  };
  const offAuth = onAuthChange((session) => {
    teardown();
    prev = 0;
    if (!session) return;
    stopSub = subscribeDirectMessages((rows) => {
      const next = unreadDmCount(rows);
      const d = notifyDecision(prev, next, {
        hidden: win.document?.visibilityState === 'hidden',
        permission: (win.Notification && win.Notification.permission) || 'denied',
      });
      // The title and icon badges are set by arrivals-watch from the combined
      // count (DR-0728); this watcher's share reaches it through the event below.
      if (d.notify) {
        try {
          const n = new win.Notification('Family Operating Systems — new message', {
            body: next === 1 ? 'You have 1 unread message.' : `You have ${next} unread messages.`,
            tag: 'poetech-dm',
          });
          n.onclick = () => { try { win.focus(); } catch { /* noop */ } };
        } catch { /* Notification constructor can throw in odd contexts — never break the app */ }
      }
      // TELL THE APP, not only the OS. This watcher is the single DM
      // subscription in the page (a second one would mean a second realtime
      // channel and a second heartbeat over the same rows), so every surface
      // that needs to know an unread count moved hears it here. The visible
      // case is the one `notifyDecision` above deliberately refuses, and
      // before this event the app answered it with nothing at all — Darrell
      // 2026-09-17: "I was even inside the Love Corner App... I believe it
      // should be able to give a better response."
      try {
        win.dispatchEvent(new win.CustomEvent(DM_UNREAD_EVENT, {
          detail: {
            prev,
            next,
            visible: win.document?.visibilityState !== 'hidden',
            newest: newestUnreadFrom(rows),
          },
        }));
      } catch { /* a page without CustomEvent must never lose the badge above */ }
      prev = next;
    });
    // The shared heartbeat deliberately sleeps while the app is hidden; the
    // doorbell is FOR the hidden state, so it rings on its own slow clock.
    hiddenTimer = setInterval(() => {
      if (win.document?.visibilityState === 'hidden') stopSub?.refresh?.();
    }, HIDDEN_HEARTBEAT_MS);
  });
  return () => { teardown(); if (typeof offAuth === 'function') offAuth(); };
}

// The user-gesture half: ask for permission (only ever from a click).
// Returns the resulting permission string, honestly 'denied' when the
// browser has no Notification at all.
export async function requestDmNotificationPermission(win = typeof window !== 'undefined' ? window : undefined) {
  const N = win && win.Notification;
  if (!N || typeof N.requestPermission !== 'function') return 'denied';
  try { return await N.requestPermission(); } catch { return 'denied'; }
}
