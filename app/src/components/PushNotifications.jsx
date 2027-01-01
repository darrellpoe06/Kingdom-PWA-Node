// =============================================================================
// PushNotifications — the control that turns a phone on, and always back off
// =============================================================================
// Darrell, 2026-09-06: "fix that so users are prompted the sermon is live...
// and also to notifications from users who text us."
//
// The surface for DR-0334. The plumbing (subscribe, encrypt, send) was built
// and tested first; this is the part a person actually touches.
//
// UX-PATTERNS conformance (read before designing, per CLAUDE.md):
//   • 2g.1 — every styled button carries `focus:outline`.
//   • 2g.2 — `min-h-[36px]`, the enforced house floor (1.5x the WCAG 2.2 AA
//     24px legal minimum).
//   • 2g.3 — no glyph-only button; every control carries words.
//   • 2f.3 — a disabled control says what it is waiting for: the button states
//     "Turning on…" / "Turning off…" while busy rather than greying in silence.
//
// FOUR RULES THIS COMPONENT KEEPS, each one a way this class of control usually
// goes wrong:
//
//   1. IT RENDERS LIVE STATE, NOT A SAVED PREFERENCE. `pushStatus()` asks the
//      browser whether a subscription genuinely exists right now. A toggle that
//      reads a stored "notifications: on" flag will cheerfully say ON after the
//      browser rotated or dropped the subscription — telling someone they are
//      covered when they are not is worse than telling them nothing
//      (Reality-Trace P15).
//   2. IT NEVER PROMPTS ON ITS OWN. `Notification.requestPermission()` fires
//      only from the button press. A prompt on page load is how an origin gets
//      permanently DENIED, after which nothing we ship can reach that person.
//   3. A DENIED BROWSER GETS THE TRUTH, NOT A DEAD BUTTON. Once denied, the
//      browser will not re-ask, so we say so and point at the only thing that
//      works — the site settings — rather than offering a button that silently
//      does nothing.
//   4. WHEN PUSH IS NOT CONFIGURED, IT RENDERS NOTHING. Absent VAPID keys the
//      honest state is "this is not set up here", and a button that cannot
//      possibly work is a lie in the shape of a control.
import React, { useCallback, useEffect, useState } from 'react';
import { supabase as defaultSupabase } from '../lib/supabase.js';
import { getInstanceId } from '../lib/table-sync.js';
import {
  enablePush, disablePush, pushStatus, PUSH_TOPICS,
} from '../lib/push-subscribe.js';
import { useVapidPublicKey } from '../lib/push-key.js';
import { doorReady, forgetYes, rememberYes, yesFor } from '../lib/push-stays.js';
import UiIcon from './UiIcon.jsx';

/** What is being turned on, with what this person already has on. */
const withYes = (reg, user, topics, win) => {
  const had = reg && win?.localStorage ? yesFor(reg, win) : null;
  return had?.user === user ? [...new Set([...had.topics, ...topics])] : topics;
};

const BTN = 'text-xs uppercase tracking-wider px-3 py-2 min-h-[36px] focus:outline focus:outline-2 focus:outline-[#B85838]';

/** Why a refusal happened, in words a person can act on. */
export const REFUSAL_TEXT = {
  denied: 'Your browser is blocking notifications for this site. Turn them back on in your browser’s site settings — we cannot ask again from here.',
  dismissed: 'No problem. You can turn this on any time.',
  unsupported: 'This browser cannot show notifications.',
  'no-service-worker': 'The app is still starting up. Try again in a moment.',
  'not-signed-in': 'Sign in first, so we know which device is yours.',
  'subscribe-failed': 'Your browser could not reach its notification service. Try again in a moment.',
  'save-failed': 'We could not save this device. Try again in a moment.',
};

export default function PushNotifications({
  topic = 'message',
  prompt,
  supabase = defaultSupabase,
  registration: given,
  vapidPublicKey,
  resolveInstanceId = getInstanceId,
  win = typeof window !== 'undefined' ? window : undefined,
  onChange,
}) {
  // THE KEY COMES FROM THE SERVER, NOT FROM THE BUNDLE. The public and private
  // halves of the VAPID pair must be from the same pair; a build-time copy of
  // the public half can drift from the runtime private half, and the result is
  // a subscription every send is rejected for, with nothing in the app able to
  // say why. `/api/push-key` reads it out of the same environment that signs.
  // An explicit prop still wins — that is the injection seam the suite uses.
  const resolvedKey = useVapidPublicKey({ skip: vapidPublicKey !== undefined });
  const vapidKey = vapidPublicKey === undefined ? resolvedKey : vapidPublicKey;
  // THE WORKER IS WAITED FOR (DR-2627). Right after an update the page is drawn before the worker is ready; asked then, this said "off"
  // to a person whose notifications were on, and never asked again.
  const [found, setFound] = useState(null);
  useEffect(() => {
    if (given !== undefined || !win) return undefined;
    let here = true;
    doorReady(win).then((r) => here && setFound(r || false));
    return () => { here = false; };
  }, [given, win]);
  const registration = given === undefined ? found || null : given;
  const waiting = given === undefined && found === null;
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  // A browser subscription can exist while the SERVER has never heard of it —
  // `subscribe()` succeeded and the save then failed. The browser is therefore
  // "subscribed" and the person will still NOT be notified, because no row
  // exists for the sender to reach. Rendering ON there would be the exact lie
  // this component exists to avoid, so a failed save suppresses the ON state
  // and keeps offering the retry until a save actually lands.
  const [unsaved, setUnsaved] = useState(false);

  const refresh = useCallback(async () => {
    if (waiting) return;
    setStatus(await pushStatus({ registration, win }));
  }, [registration, win, waiting]);

  useEffect(() => { refresh(); }, [refresh]);

  // The service worker tells the page when the browser rotated the
  // subscription, so the control stops claiming ON after it silently lapsed.
  useEffect(() => {
    const sw = win && win.navigator ? win.navigator.serviceWorker : null;
    if (!sw || typeof sw.addEventListener !== 'function') return undefined;
    const onMessage = (e) => {
      if (e && e.data && e.data.type === 'PUSH_SUBSCRIPTION_CHANGED') refresh();
    };
    sw.addEventListener('message', onMessage);
    return () => sw.removeEventListener('message', onMessage);
  }, [win, refresh]);

  const turnOn = async () => {
    setBusy(true);
    setNote('');
    try {
      const { data } = await supabase.auth.getUser();
      const userId = data && data.user ? data.user.id : null;
      const instanceId = userId ? await resolveInstanceId() : null;
      const out = await enablePush({
        registration, supabase, vapidPublicKey: vapidKey, instanceId, userId,
        topics: withYes(registration, userId, PUSH_TOPICS.includes(topic) ? [topic] : PUSH_TOPICS, win), win,
      });
      if (out.ok) rememberYes(registration, userId, out.row.topics, win);
      if (!out.ok) setNote(REFUSAL_TEXT[out.reason] || 'That did not work. Try again in a moment.');
      setUnsaved(!out.ok && out.reason === 'save-failed');
      await refresh();
      if (onChange) onChange(out);
    } catch {
      setNote('That did not work. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    setNote('');
    try {
      forgetYes(registration, win); // off is off: nothing puts it back
      const out = await disablePush({ registration, supabase });
      // push-subscribe tears down the browser subscription even when the row
      // delete fails, so this reports honestly rather than pretending the stop
      // did not happen.
      setUnsaved(false);
      if (out.rowDeleted === false && out.error) {
        setNote('Notifications are off on this device. We could not reach the server to forget it, so it may take one more try to clear.');
      }
      await refresh();
      if (onChange) onChange(out);
    } finally {
      setBusy(false);
    }
  };

  // Not configured, unsupported, or not yet resolved: render nothing rather
  // than a control that cannot work. `undefined` here means the key lookup is
  // still in flight — rendering the control and then removing it would be a
  // worse experience than the extra beat.
  if (!vapidKey) return null;
  if (!status || !status.supported) return null;

  if (status.permission === 'denied') {
    return (
      <p className="text-xs text-[#5A5751]" role="status">
        <UiIcon name="alert" /> {REFUSAL_TEXT.denied}
      </p>
    );
  }

  const label = prompt || (topic === 'live'
    ? 'Tell me when a service goes live'
    : 'Tell me when someone messages me');

  // The browser's subscription is only meaningful if the server also has it.
  const on = status.subscribed && !unsaved;

  // THE STATE IS READ AT A GLANCE, APART FROM THE ACTION (Darrell 2026-10-01:
  // "The notification on or off is confusing... can we make it a green or
  // not view so it can be obvious when we are getting them by choice?"). One
  // button used to carry both the state and the opposite action in one line
  // ("Notifications on — turn off"), behind a warning triangle, so ON read
  // like a problem. Now a dot that is green ONLY when a real subscription
  // exists (rule 1 still holds: live state, never a saved flag) names the
  // state in words, the one line under it says this was the person's own
  // choice, and the action is its own button that says only what it does.
  const stateText = on ? 'Notifications on' : 'Notifications off';
  const chosenText = topic === 'live'
    ? 'Your choice: this device is told when a service goes live.'
    : 'Your choice: this device is told when someone messages you.';
  const actionText = busy ? (on ? 'Turning off…' : 'Turning on…') : (on ? 'Turn off' : 'Turn on');

  return (
    <div className="space-y-1" data-testid="push-control" data-on={on ? '1' : '0'}>
      <div className={`flex items-center justify-between gap-2 border px-3 py-1.5 min-h-[36px] ${on ? 'border-[#5A6E3D]' : 'border-dashed border-[#C9BFA8]'}`}>
        <span className="flex items-center gap-2 text-xs uppercase tracking-wider" data-testid="push-state" role="status">
          <span aria-hidden="true" data-testid="push-state-dot" className={`inline-block w-2.5 h-2.5 rounded-full ${on ? 'bg-[#16A34A]' : 'bg-[#8A857B]'}`} />
          <UiIcon name="bell" />
          <span className={on ? 'text-[#5A6E3D] font-semibold' : 'text-[#5A5751]'}>{stateText}</span>
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={on ? turnOff : turnOn}
          data-testid="push-action"
          className={`${BTN} border ${on ? 'border-[#C9BFA8] text-[#1A1815] hover:border-[#1A1815]' : 'border-[#1A1815] text-[#1A1815] bg-white hover:bg-[#FAF8F4]'} disabled:opacity-60`}
        >
          {actionText}
        </button>
      </div>
      <p className="text-xs text-[#5A5751]" data-testid="push-reason">{on ? chosenText : label}</p>
      {note && <p className="text-xs text-[#5A5751]" role="status">{note}</p>}
    </div>
  );
}
