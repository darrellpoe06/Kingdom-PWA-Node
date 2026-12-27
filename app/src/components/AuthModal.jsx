// =============================================================================
// AuthModal — sign in / create a profile, QUIETLY, in place
// =============================================================================
// Darrell 2026-06-17: sign-in must open as a tidy in-app dialog over the page the
// user is on — never a full-page jump, never clutter. This is that surface:
//
//   - Google FIRST, in a POPUP (lib/oauth-popup.js) so they keep their place. If
//     the popup is blocked, we fall back to the classic full-page redirect — so
//     Google always works and no one is stranded.
//   - Email + password (+ the Royalty Link "trouble?" fallback) via the existing
//     PasswordAuth, embedded so this dialog owns the heading.
//
// Calm + minimal (anxiety-clarity): one obvious primary action, generous spacing,
// few words. Accessible: the focus-trapped Modal shell (role=dialog, ESC/backdrop
// close, restored focus), labelled controls, >=44px targets, aria-live status,
// WCAG 2.1 AA colors on the white panel (terracotta eyebrow #B85838 = 4.56:1 on
// white; it falls below AA on cream, hence the white card). Unbreakable: a
// popup/redirect error
// degrades to a readable message, never a dead end.
// =============================================================================
import React, { useState, useRef, useEffect } from 'react';
import { doorNameHere } from '../lib/app-doors.js';
import Modal from './Modal.jsx';
import PasswordAuth from './PasswordAuth.jsx';
import { signInWithGoogle } from '../lib/supabase.js';
import { signInWithGooglePopup } from '../lib/oauth-popup.js';
import { primeAuthProviders, guardProviderCached, guardProvider, resetAuthProvidersCache } from '../lib/auth-providers.js';
import PhoneSignInPanel from './PhoneSignInPanel.jsx';
import { tvClassFromWindow } from '../lib/device-link.js';
import { lastSignOut, describeSignOut, SIGN_OUT_CAUSES } from '../lib/sign-out-record.js';

// The sign-out this device did not ask for, if it was recent (DR-1779).
export const SIGN_OUT_SHOWN_FOR_MS = 14 * 24 * 60 * 60 * 1000;
export function unaskedSignOut(row, now = Date.now()) {
  return row && row.cause !== SIGN_OUT_CAUSES.mine && now - row.at < SIGN_OUT_SHOWN_FOR_MS ? row : null;
}

// SIGN IN WITH YOUR PHONE (DR-0658). Darrell on the Fire TV, 2026-09-25: "Hard
// to sign in on a Firestick... what happened to the qr code ways?" The phone
// door sits at the TOP of this dialog on every device. On a television (Silk /
// Fire TV / a big screen with no touch and no mouse) it is the door focus
// lands on, Enter shows the QR, and the typed doors fold behind one button so
// the whole dialog fits a 960x540 TV viewport instead of running off the
// bottom of the screen, which is what his screenshot showed.
/** A phone or a tablet: a finger, and nothing that hovers. */
const heldInHand = () => {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(hover: none) and (pointer: coarse)').matches === true;
  } catch {
    return false;
  }
};

export default function AuthModal({ open, onClose, onSignedIn = null, mode = 'signup', tv: tvProp = null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const googleRef = useRef(null);
  const phoneRef = useRef(null);
  const [tv] = useState(() => (tvProp == null ? tvClassFromWindow() : !!tvProp));
  const [showTyped, setShowTyped] = useState(false);
  const [inHand] = useState(heldInHand);

  // Ask GoTrue which providers are live the moment the dialog opens, so the
  // answer is already in hand when the member taps. Fire-and-forget on
  // purpose: it must never delay the dialog, and its failure means "unknown",
  // which proceeds. See lib/auth-providers.js for why this is not done in the
  // click handler (the user gesture a popup needs).
  useEffect(() => { if (open) primeAuthProviders(); }, [open]);

  const handleSignedIn = (session) => {
    if (onSignedIn) onSignedIn(session);
    if (onClose) onClose();
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);

    // CHECK WHAT GoTrue SAID (2026-09-11). supabase-js builds the /authorize
    // URL client-side and never errors, so without this the app cheerfully
    // sends the browser to a dead endpoint — which on 2026-09-11 put GoTrue's
    // raw 400 JSON in front of a church meeting with no way back. Read
    // SYNCHRONOUSLY from the probe primed on open: awaiting here would spend
    // the user gesture window.open needs. Not yet known means proceed, exactly
    // as before — never a lockout for a flaky network.
    const gate = guardProviderCached('google');
    if (!gate.ok) {
      setBusy(false);
      setError(gate.message);
      return;
    }

    let res;
    try {
      res = await signInWithGooglePopup();
    } catch (e) {
      res = { error: { message: (e && e.message) || 'Google sign-in could not start.' } };
    }
    if (res && res.ok) { setBusy(false); handleSignedIn(null); return; }
    // Popup blocked / unsupported / failed to start → fall back to the classic
    // full-page redirect so Google still works.
    if (res && (res.blocked || res.unsupported || res.error)) {
      const fb = await signInWithGoogle();
      if (fb && fb.error) {
        setBusy(false);
        setError(fb.error.message || 'Google sign-in isn’t available right now — use email below.');
      }
      // On a successful redirect start the page navigates away; nothing more to do.
      return;
    }

    // Cancelled: the popup closed with no session. Usually that IS a cancel —
    // but it is also what a dead provider looks like when the pre-flight probe
    // could not reach GoTrue. Ask once more with a fresh cache so a real
    // outage explains itself instead of leaving the dialog silent.
    setBusy(false);
    resetAuthProvidersCache();
    const recheck = await guardProvider('google');
    if (!recheck.ok) setError(recheck.message);
  };

  const googleButton = (
    <button
      ref={googleRef}
      type="button"
      onClick={handleGoogle}
      disabled={busy}
      className="w-full inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider px-4 py-3 min-h-[48px] border-2 border-[#1A1815] text-[#1A1815] bg-white hover:bg-[#FAF8F4] disabled:opacity-50 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.35 0-4.34-1.59-5.05-3.71H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.95 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l2.99-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58z"/></svg>
      {busy ? 'Opening Google…' : 'Continue with Google'}
    </button>
  );

  const orRule = (
    <div className="flex items-center gap-3 my-3" aria-hidden="true">
      <span className="h-px flex-grow bg-[#E8E4DC]" />
      <span className="text-[0.6875rem] uppercase tracking-wider text-[#5A5751]">or</span>
      <span className="h-px flex-grow bg-[#E8E4DC]" />
    </div>
  );

  const whyOut = open ? unaskedSignOut(lastSignOut()) : null; // read fresh each time the sheet opens
  const header = (
    <>
      <div className="text-[0.625rem] uppercase tracking-[0.3em] text-[#B85838] font-semibold">{doorNameHere()} · Welcome</div>
      <h2
        id="auth-modal-h"
        className={tv ? 'text-xl mt-1 mb-1' : 'text-2xl mt-1 mb-1'}
        style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' }}
      >
        Sign in or create your profile
      </h2>
      <p className={tv ? 'text-sm text-[#5A5751] mb-3' : 'text-sm text-[#5A5751] mb-4'} style={{ fontFamily: '"Fraunces", serif' }}>
        Sign in to sync across your devices. It’s free, built for our community, and never sold.
      </p>
      {whyOut && (
        <p className="text-xs text-[#5A5751] mb-3" data-testid="why-signed-out">
          {describeSignOut(whyOut)}
        </p>
      )}
      {error && <p className="text-xs text-[#7A1F1F] mb-3" role="alert" aria-live="assertive">{error}</p>}
    </>
  );

  if (tv) {
    // A television: the phone door first and focused, the typed doors beside
    // it, folded until asked for. Two columns so it all fits 960x540.
    return (
      <Modal open={open} onClose={onClose} labelledBy="auth-modal-h" maxWidthClass="max-w-4xl" closeLabel="Close sign-in" initialFocusRef={phoneRef}>
        {header}
        <div className="grid grid-cols-2 gap-4 items-start">
          <PhoneSignInPanel tv buttonRef={phoneRef} onSignedIn={handleSignedIn} />
          <div>
            {googleButton}
            {orRule}
            {showTyped ? (
              <PasswordAuth mode={mode} embedded onSignedIn={handleSignedIn} />
            ) : (
              <button
                type="button"
                onClick={() => setShowTyped(true)}
                data-testid="auth-typed-doors"
                className="w-full text-xs font-semibold uppercase tracking-wider px-4 py-3 min-h-[48px] border-2 border-[#1A1815] text-[#1A1815] bg-white hover:bg-[#FAF8F4] focus:outline focus:outline-4 focus:outline-offset-2 focus:outline-[#B85838]"
              >
                Type a phone number and PIN, or email
              </button>
            )}
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="auth-modal-h" maxWidthClass="max-w-sm" closeLabel="Close sign-in" initialFocusRef={googleRef}>
      {header}

      {/* At the top on a laptop, a shared screen, a TV browser that hides its
          name. In a hand it is last: "Sign in with your phone" shows a code to
          scan with ANOTHER phone, and somebody new taps it first and is stuck
          (DR-2451, seen walking a new leader's invite). */}
      {!inHand && <PhoneSignInPanel buttonRef={phoneRef} onSignedIn={handleSignedIn} />}
      {!inHand && orRule}

      {/* PRIMARY on a phone: Google, in a popup so you keep your place. */}
      {googleButton}

      {orRule}

      {/* SECONDARY: email + password, with the Royalty Link fallback inside. */}
      <PasswordAuth mode={mode} embedded onSignedIn={handleSignedIn} />
      {inHand && (
        <details className="mt-4 border-t border-[#E8E4DC] pt-2" data-testid="sign-in-by-code">
          <summary className="min-h-[44px] flex items-center text-sm text-[#5A5751] cursor-pointer">Already signed in on another phone? Use a code</summary>
          <PhoneSignInPanel buttonRef={phoneRef} onSignedIn={handleSignedIn} />
        </details>
      )}
    </Modal>
  );
}
