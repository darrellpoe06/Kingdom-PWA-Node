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
import { TLC_HERO_LEFT, TLC_HERO_RIGHT } from './TlcArt.jsx';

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
        {tile.sub ? <span className="hidden sm:block text-xs text-[#5A5751] leading-snug">{tile.sub}</span> : null}
      </span>
    </>
  );
  const cls = `${TLC_CARD} flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 w-full sm:min-h-[7rem] hover:border-[#B85838] hover:-translate-y-0.5 transition ${FOCUS}`;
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
    <div className="space-y-6 sm:space-y-8" data-testid="tlc-home">
      {/* THE HERO (DR-2475): the app bar already carries the name and mark, so this says what the practice does
          and offers the one thing a client came for. Words and scheduling on the left, the window and flowers beside
          them on a powder field (above them on a phone). The pictures are decoration. */}
      <section className="overflow-hidden rounded-[2rem] bg-white border border-[#E8E4DC] lg:grid lg:grid-cols-[1.3fr_1fr]" aria-label="Welcome">
        <div className="relative h-32 sm:h-52 lg:h-auto lg:order-2 bg-[#E8E4DC]" aria-hidden="true">
          <span className="absolute inset-y-0 left-0 w-1/2 lg:w-full bg-no-repeat bg-left-bottom lg:bg-center bg-cover" style={{ backgroundImage: `url(${TLC_HERO_LEFT})` }} />
          <span className="lg:hidden absolute inset-y-0 right-0 w-1/2 bg-no-repeat bg-right bg-cover" style={{ backgroundImage: `url(${TLC_HERO_RIGHT})` }} />
        </div>
        <div className="px-5 py-6 sm:px-10 sm:py-10 lg:py-12 text-left">
          <p className="text-[0.625rem] sm:text-xs uppercase tracking-[0.28em] text-[#B85838] font-semibold">{TLC_BRAND.motto}</p>
          <p className="mt-3 text-[2rem] sm:text-5xl leading-[1.08] text-[#1A1815]" style={{ ...SERIF, textWrap: 'balance' }}>{TLC_BRAND.tagline}</p>
          <span className="tlc-champagne block w-16 border-t-2 border-[#B85838] mt-4" aria-hidden="true" />
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#5A5751]">{TLC_BRAND.care}</p>
          <span className="tlc-champagne mt-3 inline-block rounded-full border border-[#B85838] px-4 py-1 text-xs sm:text-sm text-[#1A1815]">{TLC_BRAND.faithNote}</span>

          {/* THE PRIMARY ACTION (DR-2471): the whole card is the link to the practice's live scheduler. */}
          <section aria-label="Schedule a session" className="mt-6">
            <a href={TLC_BRAND.bookingUrl} target="_blank" rel="noopener noreferrer" data-testid="tlc-home-schedule" className={`tlc-gold-ring flex items-center gap-3 sm:gap-4 rounded-2xl bg-white p-3.5 sm:p-5 shadow-lg hover:-translate-y-0.5 transition ${FOCUS}`}>
              <span className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[#E8E4DC] text-[#B85838] shrink-0" aria-hidden="true"><UiIcon name="video" className="text-2xl sm:text-4xl" strokeWidth={1.6} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg sm:text-2xl leading-tight text-[#1A1815]" style={SERIF}>Schedule a Telehealth Therapy Session</span>
                <span className="block text-xs sm:text-sm text-[#5A5751] mt-1 leading-snug">Book your virtual appointment with a licensed therapist.</span>
              </span>
              <span className="inline-flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#1A1815] text-white shrink-0" aria-hidden="true"><svg className="w-5 h-5 sm:w-7 sm:h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
            </a>
          </section>

          <div className="mt-6 flex items-center gap-3">
            {photo ? <img src={photo} alt="" width="44" height="44" className={`${TLC_PORTRAIT} w-11 h-11`} /> : null}
            <div className="min-w-0">
              <h2 className="text-lg leading-tight" style={SERIF}><span className="text-[#5A5751] font-normal">{greetingFor(hour)},</span> {who}</h2>
              {signedIn ? null : <p className="text-xs sm:text-sm text-[#5A5751] mt-0.5 leading-snug">{TLC_BRAND.guestLine}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* The client's own cards first; the office's tools (marked by the door, which role-gates them) stand apart. */}
      {[{ label: 'Quick actions', list: tiles.filter((t) => !t.admin) }, { label: 'Practice administration', list: tiles.filter((t) => t.admin), heading: true }]
        .filter((g) => g.list.length > 0).map((g) => (
          <section key={g.label} aria-label={g.label}>
            {g.heading ? <h2 className="mt-4 mb-2 text-[0.625rem] uppercase tracking-[0.3em] font-semibold text-[#5A5751]">{g.label}</h2> : null}
            <div className="ts-grid-collapse grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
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
