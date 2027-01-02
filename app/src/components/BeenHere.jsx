// "Have you been here before?" (DR-2669). Two accounts of one person become one by their own PIN or password, and what we have for them is
// shown to be put right. It never says another account was found: a name is easily typed, and who uses our apps is their own business.
import React, { useEffect, useRef, useState } from 'react';
import { readPersistedSession, supabase } from '../lib/supabase.js';
import { beenHere } from '../lib/one-account.js';
import { givenName } from '../lib/given-name.js';
import { LATER } from '../lib/been-here-boot.js';
import WaysIn from './WaysIn.jsx';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const BTN = `w-full min-h-[48px] px-4 py-2 border-2 border-[#1A1815] text-base font-semibold disabled:opacity-50 ${FOCUS}`;
const MAIN = `${BTN} bg-[#1A1815] text-white`;
const QUIET = `${BTN} bg-white text-[#1A1815]`;
const FIELD = `mt-1 w-full border border-[#1A1815] px-3 py-2 min-h-[48px] text-base text-[#1A1815] bg-white ${FOCUS}`;

export default function BeenHere({ onClose, reload = () => window.location.reload() }) {
  const [step, setStep] = useState('ask'); // ask, phone, email, mine
  const [who, setWho] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [joined, setJoined] = useState(false);
  const head = useRef(null);
  useEffect(() => {
    head.current?.focus?.();
  }, [step]);
  const session = readPersistedSession();
  const name = givenName(session);
  const tell = (w) => supabase.rpc('say_been_here', { p_said: w });
  const go = (to) => {
    setStep(to);
    setWho('');
    setSecret('');
    setSaid('');
  };
  const later = () => {
    try {
      window.sessionStorage.setItem(LATER, session.user.id);
    } catch {
      /* asked again on the next page */
    }
    onClose();
  };
  const first = async () => {
    setBusy(true);
    await Promise.resolve(tell('new')).catch(() => {});
    setBusy(false);
    go('mine');
  };
  const prove = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaid('');
    const r = await beenHere(supabase, who, secret);
    if (r.ok) await Promise.resolve(tell('joined')).catch(() => {});
    setBusy(false);
    if (!r.ok) {
      setSaid(r.message);
      return;
    }
    setJoined(true);
    go('mine');
  };
  const phone = step === 'phone';
  return (
    <div className="fixed inset-0 z-[90] bg-black/60 flex items-end sm:items-center justify-center print:hidden">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="been-here"
        data-testid="been-here"
        className="w-full sm:w-[30rem] max-h-[92vh] overflow-y-auto bg-white text-[#1A1815] border-2 border-[#1A1815] p-4 space-y-3 text-base"
      >
        <h2 id="been-here" ref={head} tabIndex={-1} className="text-xl font-semibold focus:outline-none">
          {step === 'mine'
            ? joined
              ? 'Welcome back. Everything you had is here.'
              : 'Is this how to reach you?'
            : step === 'ask'
              ? `${name ? `${name}, have` : 'Have'} you been here before?`
              : phone
                ? 'Your cell number and PIN'
                : 'Your other email and its password'}
        </h2>
        {step === 'ask' && (
          <>
            <p>
              You are one person, however many emails or phone numbers you have. If you ever signed in to any of our apps another way, tell us here and it all
              becomes one account.
            </p>
            <button type="button" className={MAIN} onClick={() => go('phone')}>
              Yes, with my cell number and PIN
            </button>
            <button type="button" className={QUIET} onClick={() => go('email')}>
              Yes, with another email
            </button>
            <button type="button" className={QUIET} disabled={busy} onClick={first}>
              No, this is my first time
            </button>
            <button type="button" className={`min-h-[44px] underline ${FOCUS}`} onClick={later}>
              Ask me later
            </button>
          </>
        )}
        {(phone || step === 'email') && (
          <form onSubmit={prove} className="space-y-3">
            <label className="block">
              {phone ? 'Cell phone number' : 'Email address'}
              <input
                className={FIELD}
                type={phone ? 'tel' : 'email'}
                autoComplete={phone ? 'tel' : 'email'}
                value={who}
                onChange={(e) => setWho(e.target.value)}
              />
            </label>
            <label className="block">
              {phone ? 'Your 6-digit PIN' : 'Its password'}
              <input
                className={FIELD}
                type="password"
                inputMode={phone ? 'numeric' : undefined}
                maxLength={phone ? 6 : 72}
                autoComplete="current-password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
              />
            </label>
            {said && (
              <p role="alert" className="text-[#7A1F1F]">
                {said} If you do not remember it, whoever runs this app can make them one for you.
              </p>
            )}
            <button type="submit" className={MAIN} disabled={busy || !who.trim() || secret.length < 6}>
              {busy ? 'One moment…' : 'That is me'}
            </button>
            <button type="button" className={`min-h-[44px] underline ${FOCUS}`} onClick={() => go('ask')}>
              Back
            </button>
          </form>
        )}
        {step === 'mine' && (
          <>
            <p>
              {joined
                ? 'Either way of signing in opens it now. Is this still how to reach you?'
                : 'Add another number or email any time. They all open this one account.'}
            </p>
            <WaysIn />
            <button
              type="button"
              className={MAIN}
              onClick={() => {
                onClose();
                if (joined) reload();
              }}
            >
              That is right
            </button>
          </>
        )}
      </section>
    </div>
  );
}
