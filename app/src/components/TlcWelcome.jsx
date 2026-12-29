// =============================================================================
// TlcWelcome — the TLC app's first screen: the brand alone, Sign In, Create
// Account, and a way past (the reference's welcome; DR-1197)
// =============================================================================
// Darrell, 2026-10-21, with DR-1171 live on his phone: "Still does not look
// like this." The reference's welcome is a SCREEN, not a card in a page: no
// bar above it, no tagline repeated above it, no control row, nothing under
// it. This stands in FRONT of the door (fixed, above the floaters) while
// tlc-welcome.js says it should — a guest on a fresh open — and the whole
// door stays mounted beneath, untouched: every section, the header with its
// Book / Sign in / hideaway, the reader. Three ways off it, every one a thing
// the door already does: Sign in and Create an account open the door's own
// entry (PasswordAuth) in the bar; Continue without an account lowers the
// screen onto the home. No width cap (consistency-guard, DR-0246): the
// column is the screen's own width on a phone and a fixed 24rem measure
// from `sm` up; on a wall-size screen the words and the corner pictures grow (DR-2520). Pure presentation; the words are tlc-practice.js's.
// =============================================================================
import React, { useEffect } from 'react';
import { TLC_BRAND } from '../lib/tlc-practice.js';
import { TLC_BTN_PRIMARY, TLC_BTN_SECONDARY } from '../lib/tlc-ui.js';
import { TlcMark, TLC_HERO_LEFT, TLC_HERO_RIGHT } from './TlcArt.jsx';

const SERIF = { fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' };
const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function TlcWelcome({ onSignIn = () => {}, onCreateAccount = () => {}, onContinue = () => {} }) {
  // The door beneath does not scroll while the welcome stands in front of it.
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${TLC_BRAND.name}`}
      data-testid="tlc-welcome"
      className="fixed inset-0 z-[90] overflow-y-auto bg-white text-[#1A1815]"
    >
      {/* The reference's corners: the hydrangeas at the left, the sofa at the right. */}
      <span className="pointer-events-none absolute left-0 top-0 w-36 h-44 sm:w-72 sm:h-80 2xl:w-[30vw] 2xl:h-[33vw] bg-no-repeat bg-left-top bg-contain" aria-hidden="true" style={{ backgroundImage: `url(${TLC_HERO_LEFT})` }} />
      <span className="pointer-events-none absolute right-0 top-0 w-36 h-40 sm:w-72 sm:h-80 2xl:w-[30vw] 2xl:h-[33vw] bg-no-repeat bg-right-top bg-contain" aria-hidden="true" style={{ backgroundImage: `url(${TLC_HERO_RIGHT})` }} />
      <div className="relative min-h-full flex flex-col items-center justify-between px-6 pt-24 sm:pt-32 pb-8 sm:pb-12 text-center">
        <div className="flex-1 flex flex-col items-center justify-center min-[1800px]:[zoom:1.4]">
          {/* The mark, the name, the motto; the gold rule; the care line as the
              headline; Christ-centered care offered, never required (DR-2471). */}
          <TlcMark className="w-24 h-24 mb-1" />
          <div className="text-6xl leading-none" style={{ ...SERIF, fontWeight: 700, fontStyle: 'italic' }}>TLC</div>
          <div className="mt-1 text-2xl text-[#1A1815] font-medium">Therapy Solutions</div>
          <div className="mt-3 text-base text-[#B85838] font-medium tracking-wide">{TLC_BRAND.motto}</div>
          <span className="tlc-champagne block w-12 border-t-2 border-[#B85838] my-4" aria-hidden="true" />
          <h1 className="text-2xl sm:text-3xl leading-tight mb-3 sm:w-[30rem]" style={{ ...SERIF, fontStyle: 'italic', fontWeight: 500 }}>{TLC_BRAND.care}</h1>
          <p className="rounded-full bg-[#1A1815] text-white px-5 py-1.5 text-sm mb-4" style={{ fontFamily: '"Fraunces", serif', fontStyle: 'italic', fontWeight: 500 }}>{TLC_BRAND.faithNote}</p>
          <p className="text-base text-[#1A1815] sm:w-96 mx-auto" style={{ fontFamily: '"Fraunces", serif', fontStyle: 'italic' }}>{TLC_BRAND.tagline}</p>
          <p className="text-sm text-[#5A5751] sm:w-96 mx-auto mt-1">{TLC_BRAND.blurb}</p>
        </div>
        <div className="w-full sm:w-96 flex flex-col gap-3 mt-7 min-[1800px]:[zoom:1.4]">
          <button type="button" onClick={onSignIn} className={`${TLC_BTN_PRIMARY} w-full min-h-[3.25rem] text-base`}>Sign in</button>
          <button type="button" onClick={onCreateAccount} className={`${TLC_BTN_SECONDARY} w-full min-h-[3.25rem] text-base`}>Create an account</button>
          <button type="button" onClick={onContinue} className={`mt-2 text-sm underline underline-offset-4 text-[#5A5751] hover:text-[#1A1815] py-2 ${FOCUS}`}>Continue without an account</button>
        </div>
      </div>
    </div>
  );
}
