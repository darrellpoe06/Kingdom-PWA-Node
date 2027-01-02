// ONE PLAIN QUESTION, WHERE THE ANSWER MATTERS (DR-2412). A tenant reading their own messages is asked once whether their
// phone should ring when we write. The general card said "notifications" on any page and was easy to wave away; this says
// what it does, in the place it does it. "No thank you" is kept and never asked again; the switch in the app's own
// Notifications stays for a change of mind. Nothing shows where it could not work, or where the phone already rings.
import React, { useEffect, useState } from 'react';
import PushNotifications from '../../components/PushNotifications.jsx';
import { pushStatus } from '../../lib/push-subscribe.js';
import { doorReady } from '../../lib/push-stays.js';
import { useVapidPublicKey } from '../../lib/push-key.js';

const KEY = 'poe-properties-ring-answered';
const OFFICE = 'poe-properties-office-ring-answered'; // ours and a tenant's are two questions
const answered = (key) => {
  try {
    return Boolean(window.localStorage.getItem(key));
  } catch {
    return false;
  }
};
const keepAnswer = (key, said) => {
  try {
    window.localStorage.setItem(key, said);
  } catch {
    /* a private window: asked again next visit */
  }
};

export default function RingMyPhone({ status = pushStatus, Control = PushNotifications, vapidPublicKey, office = false }) {
  const kept = office ? OFFICE : KEY;
  const who = office ? 'a tenant writes' : 'we write to you';
  const key = useVapidPublicKey({ skip: vapidPublicKey !== undefined });
  const works = Boolean(vapidPublicKey === undefined ? key : vapidPublicKey);
  const [ask, setAsk] = useState(false);
  const [rings, setRings] = useState(false);
  useEffect(() => {
    let here = true;
    if (works && !answered(kept))
      doorReady()
        .then((registration) => status({ registration }))
        .then(
        (s) => here && setAsk(s.supported && s.permission !== 'denied' && !s.subscribed),
        () => {}
      );
    return () => {
      here = false;
    };
  }, [works, status, kept]);
  if (rings)
    return (
      <p role="status" className="text-sm text-[#1A1815] mb-2" data-testid="ring-on">
        Done. This phone will ring when {who}.
      </p>
    );
  if (!ask) return null;
  return (
    <div className="mb-3 border border-[#E8E4DC] p-3" data-testid="ring-my-phone">
      <p className="text-sm text-[#1A1815] mb-2">Want this phone to ring when {who}? It costs nothing, and you can turn it off any time.</p>
      <Control
        topic="message"
        prompt="Only for messages meant for you."
        onChange={(r) => {
          if (!r?.ok) return;
          keepAnswer(kept, 'yes');
          setRings(true);
        }}
      />
      <button
        type="button"
        className="underline text-sm min-h-[44px] text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
        onClick={() => {
          keepAnswer(kept, 'no');
          setAsk(false);
        }}
      >
        No thank you
      </button>
    </div>
  );
}
