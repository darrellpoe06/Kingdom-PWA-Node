// The invited person's side: sign in, and the bus ministry opens by itself (0412, DR-2451).
import React, { Suspense, useCallback, useEffect, useState } from 'react';
import supabase, { onAuthChange } from '../lib/supabase.js';
import { BUS_JOINED, letGoOfInvite } from '../lib/bus-invite.js';

const AuthModal = React.lazy(() => import('./AuthModal.jsx'));
const accept = async (token) => {
  const { data, error } = await supabase.rpc('bus_accept', { p_token: token });
  return error || !data ? { reason: 'unreachable' } : data;
};
const WORDS = {
  out: 'You are invited to the bus ministry. Sign in with your name, your cell number and a PIN you choose. It opens by itself.',
  asking: 'Opening the bus ministry for you…',
  ended: 'This invite was already used, or it has ended. If the bus ministry is not open for you, ask the church office for a new one.',
  office: 'This link works. It is for the person you made it for, so send it to them. It was not used up.',
  unreachable: 'The church could not be reached just now. Your invite is safe on this phone.',
};

export default function BusInviteBanner({ token, ask = accept, watch = onAuthChange }) {
  const [at, setAt] = useState('out');
  const [sheet, setSheet] = useState(false);
  const go = useCallback(async () => {
    setAt('asking');
    let r;
    try {
      r = await ask(token);
    } catch {
      r = { reason: 'unreachable' };
    }
    if (r.connected) {
      letGoOfInvite();
      setAt(r.role === 'coordinator' ? 'runs' : 'in');
      window.dispatchEvent(new Event(BUS_JOINED));
    } else if (r.reason === 'ended' || r.reason === 'office') {
      letGoOfInvite();
      setAt(r.reason);
    } else setAt(r.reason === 'signed-out' ? 'out' : 'unreachable');
  }, [ask, token]);
  useEffect(() => {
    let once = false;
    return watch((s) => {
      if (!s) setAt((was) => (once ? was : 'out'));
      else if (!once) {
        once = true;
        go();
      }
    });
  }, [watch, go]);
  return (
    <div
      className="bg-[#1A1815] text-white px-4 py-3 flex items-center justify-between gap-3 flex-wrap print:hidden"
      aria-live="polite"
      data-read-skip
      data-testid="bus-invite-banner"
    >
      <span className="text-base">
        {at === 'runs' && '✓ You are in. You can run the bus ministry now. It is under Bus Ministry, at the top.'}
        {at === 'in' && '✓ You are in. Your schedule is under Bus Ministry, at the top.'}
        {WORDS[at]}
      </span>
      {at === 'out' && (
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="min-h-[48px] px-5 bg-white text-[#1A1815] text-base font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
        >
          Sign in to open it
        </button>
      )}
      {sheet && (
        <Suspense fallback={null}>
          <AuthModal open onClose={() => setSheet(false)} onSignedIn={() => setSheet(false)} mode="signup" />
        </Suspense>
      )}
      {at === 'unreachable' && (
        <button
          type="button"
          onClick={go}
          className="min-h-[44px] px-4 border border-white text-white text-sm focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
        >
          Try again
        </button>
      )}
    </div>
  );
}
