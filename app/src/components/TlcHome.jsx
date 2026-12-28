// =============================================================================
// TlcHome — the home of the TLC app, drawn the reference's way (DR-1171, DR-1197)
// =============================================================================
// Darrell, 2026-10-21, with DR-1156 and DR-1170 live on his phone: "It's better
// but it does not look like this at all" — and, with DR-1171 live: "Still does
// not look like this." The reference's home: a greeting with the person's
// picture, a quote card on a dark field, a 2x2 of quick actions with an icon
// in each, a "need to schedule?" row, a bottom bar. Every tile here opens a
// section the door already has; nothing is new. The welcome (Sign in / Create
// an account) is its own screen now (TlcWelcome.jsx), so this is the home
// for everyone past it: a guest meets "Welcome", a signed-in person their name.
// PURE presentation: the words come from tlc-practice.js and the sections
// the door passes in; the verse is the KJV line the Learn space already
// carries verbatim (PracticeLearn.jsx), never typed from memory (DR-0076).
// =============================================================================
import React from 'react';
import UiIcon from './UiIcon.jsx';
import { TLC_BRAND } from '../lib/tlc-practice.js';
import { TLC_CARD, TLC_ICON_WELL_GOLD, TLC_PORTRAIT } from '../lib/tlc-ui.js';
import { TlcMark, TLC_HERO_LEFT, TLC_HERO_RIGHT } from './TlcArt.jsx';

const SERIF = { fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.02em' };
const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

/** The KJV line the Learn space opens with (PracticeLearn.jsx), verbatim. */
export const HOME_VERSE = 'Get wisdom, and with all thy getting get understanding (Proverbs 4:7).';

/** "Good morning" before noon, "Good afternoon" before five, "Good evening" after. */
export function greetingFor(hour) {
  const h = Number.isFinite(hour) ? hour : 12;
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** A quiet leaf, drawn once, for the corner of the quote card (decoration only). */
function Leaf({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="currentColor">
      <path d="M58 6C34 6 12 22 8 50c-1 4 1 8 5 8 28-4 44-26 45-52z" opacity="0.9" />
      <path d="M12 56C24 40 36 28 54 12" stroke="#FAF8F4" strokeWidth="1.5" fill="none" opacity="0.5" />
    </svg>
  );
}

// A quick action: the icon in its well, the label, the arrow — a square-ish
// card so two sit side by side on a phone, the reference's 2x2.

/** A care card, the reference's shape: the icon in its soft blue well, the
 *  title, a short gold rule, the line under it. Stacked on a narrow phone,
 *  icon beside the words from sm up. */
function Tile({ tile }) {
  const inner = (
    <>
      <span className={TLC_ICON_WELL_GOLD} aria-hidden="true"><UiIcon name={tile.icon || 'sparkle'} className="text-xl" /></span>
      <span className="min-w-0 text-left">
        <span className="block text-[0.9375rem] font-semibold text-[#1A1815] leading-snug">{tile.label}</span>
        <span className="tlc-champagne block w-9 border-t-2 border-[#B85838] my-1.5" aria-hidden="true" />
        {tile.sub ? <span className="block text-xs text-[#5A5751] leading-snug">{tile.sub}</span> : null}
      </span>
    </>
  );
  const cls = `${TLC_CARD} flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 w-full min-h-[6.5rem] hover:border-[#B85838] hover:-translate-y-0.5 transition ${FOCUS}`;
  if (tile.href) {
    return <a href={tile.href} target="_blank" rel="noopener noreferrer" className={cls} data-testid={`tlc-home-tile-${tile.id}`}>{inner}</a>;
  }
  return <button type="button" onClick={tile.onOpen} className={cls} data-testid={`tlc-home-tile-${tile.id}`}>{inner}</button>;
}

export default function TlcHome({
  signedIn = false,
  name = '',
  photo = '',
  tiles = [],
  hour = new Date().getHours(),
}) {
  const who = signedIn ? (name || 'Welcome') : 'Welcome';
  return (
    <div className="space-y-3.5 sm:space-y-5" data-testid="tlc-home">
      {/* THE HERO, THE REFERENCE'S FIRST THING (DR-2471): the hydrangeas at
          the left, the sofa by the window at the right, and between them the
          mark, the name, the motto, the care line and the welcome it carries.
          The pictures are backgrounds (decoration); the words stand on white. */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-[#E8E4DC] px-4 pt-5 pb-4 sm:px-8 sm:pt-7 sm:pb-6 text-center" aria-label="Welcome">
        <span className="absolute left-0 top-0 w-28 h-36 sm:w-56 sm:h-64 bg-no-repeat bg-left-top bg-contain opacity-70 sm:opacity-100" aria-hidden="true" style={{ backgroundImage: `url(${TLC_HERO_LEFT})` }} />
        <span className="absolute right-0 top-0 w-28 h-32 sm:w-56 sm:h-60 bg-no-repeat bg-right-top bg-contain opacity-70 sm:opacity-100" aria-hidden="true" style={{ backgroundImage: `url(${TLC_HERO_RIGHT})` }} />
        <div className="relative flex flex-col items-center">
          <div className="flex items-center justify-center gap-1.5">
            <TlcMark className="w-14 h-14 sm:w-20 sm:h-20 shrink-0" />
            <div className="text-left">
              <div className="text-4xl sm:text-6xl leading-none text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif', fontWeight: 700, fontStyle: 'italic', letterSpacing: '-0.02em' }}>TLC</div>
              <div className="text-base sm:text-2xl leading-tight text-[#1A1815] font-medium">Therapy Solutions</div>
            </div>
          </div>
          <svg className="tlc-champagne block w-44 sm:w-72 h-3 mt-1 text-[#B85838]" viewBox="0 0 288 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M4 9C70 1 190 0 284 5" /></svg>
          <p className="mt-2.5 text-sm sm:text-lg text-[#B85838] font-medium tracking-wide">{TLC_BRAND.motto}</p>
          <span className="tlc-champagne mt-2.5 inline-block rounded-full border border-[#B85838] bg-white px-3.5 py-1.5 sm:px-5">
            <span className="block text-[0.8125rem] sm:text-base text-[#1A1815] leading-snug" style={{ fontFamily: '"Fraunces", serif', fontStyle: 'italic', fontWeight: 500 }}>{TLC_BRAND.care}</span>
          </span>
          <div className="mt-2 flex items-center justify-center gap-2.5">
            <span className="tlc-champagne block w-8 sm:w-14 border-t border-[#B85838]" aria-hidden="true" />
            <span className="rounded-full bg-[#1A1815] text-white px-4 py-1 text-xs sm:text-sm" style={{ fontFamily: '"Fraunces", serif', fontStyle: 'italic', fontWeight: 500 }}>{TLC_BRAND.faithNote}</span>
            <span className="tlc-champagne block w-8 sm:w-14 border-t border-[#B85838]" aria-hidden="true" />
          </div>
        </div>
        {/* The greeting: the person's own picture when they have one; the
            hour's greeting; their name; the line for a guest. */}
        <div className="relative mt-4 pt-3.5 border-t border-[#E8E4DC] flex items-center justify-center gap-3 text-left">
          {photo ? <img src={photo} alt="" width="44" height="44" className={`${TLC_PORTRAIT} w-11 h-11`} /> : null}
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl leading-tight" style={SERIF}><span className="text-[#5A5751] font-normal">{greetingFor(hour)},</span> {who}</h2>
            <p className="text-xs sm:text-sm text-[#5A5751] mt-0.5 leading-snug">{signedIn ? TLC_BRAND.tagline : TLC_BRAND.guestLine}</p>
          </div>
        </div>
      </section>

      {/* THE PRIMARY ACTION (DR-2471), the reference's wide card: the video
          visit mark, a gold rule, the words, the round navy arrow. The whole
          card is the link to the practice's live scheduler. */}
      <section aria-label="Schedule a session">
        <a href={TLC_BRAND.bookingUrl} target="_blank" rel="noopener noreferrer" data-testid="tlc-home-schedule" className={`${TLC_CARD} flex items-center gap-3 sm:gap-5 hover:border-[#B85838] hover:-translate-y-0.5 transition ${FOCUS}`}>
          <span className="inline-flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-[#E8E4DC] text-[#B85838] shrink-0" aria-hidden="true"><UiIcon name="video" className="text-3xl sm:text-5xl" strokeWidth={1.6} /></span>
          <span className="tlc-champagne self-stretch border-l-2 border-[#B85838]" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-left">
            <span className="block text-lg sm:text-2xl leading-tight text-[#1A1815]" style={SERIF}>Schedule a Telehealth Therapy Session</span>
            <span className="block text-xs sm:text-sm text-[#5A5751] mt-1 leading-snug">Book your virtual appointment with a licensed therapist.</span>
          </span>
          <span className="tlc-gold-ring inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#1A1815] text-white shrink-0" aria-hidden="true"><svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
        </a>
      </section>

      {/* The client's own cards first; the office's tools (marked by the door, which role-gates them) stand apart. */}
      {[{ label: 'Quick actions', list: tiles.filter((t) => !t.admin) }, { label: 'Practice administration', list: tiles.filter((t) => t.admin), heading: true }]
        .filter((g) => g.list.length > 0).map((g) => (
          <section key={g.label} aria-label={g.label}>
            {g.heading ? <h2 className="mt-4 mb-2 text-[0.625rem] uppercase tracking-[0.3em] font-semibold text-[#5A5751]">{g.label}</h2> : null}
            <div className="ts-grid-collapse grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {g.list.map((t) => <Tile key={t.id} tile={t} />)}
            </div>
          </section>
        ))}

      <p className="text-xs text-[#5A5751] text-center px-2">{TLC_BRAND.faithLine}</p>

      {/* The quote card: the Word's own line, on a quiet card (the theme
          paints the card), the leaf in the corner. */}
      <section className={`${TLC_CARD} relative overflow-hidden flex flex-col justify-center`} aria-label="A word for today">
        <Leaf className="tlc-champagne absolute -right-3 -bottom-4 w-24 h-24 text-[#5A5751] opacity-40" />
        <p className="relative text-lg sm:text-xl leading-snug sm:w-96" style={{ fontFamily: '"Fraunces", serif', fontWeight: 500 }}>“{HOME_VERSE.replace(/\s*\(Proverbs 4:7\)\.$/, '.')}”</p>
        <p className="relative text-[0.625rem] uppercase tracking-[0.3em] mt-3 text-[#5A5751]">Proverbs 4:7 · KJV</p>
      </section>
    </div>
  );
}
