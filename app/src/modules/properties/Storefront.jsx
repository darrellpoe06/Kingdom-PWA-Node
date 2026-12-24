// =============================================================================
// Storefront — the apartments, shown the way a shop shows its goods
// =============================================================================
// Darrell, 2026-08-28: "It should have the Apartments shown in the Properties
// Tab... like the MooreDivahs App has except this is places to live... without
// an account!!!!!!!!!"
//
// ONE storefront, BOTH doors. The PoeTech Properties tab and the standalone
// poetech.us/properties door render the same card from the same rows, so a
// renter sees the same shelf whichever way they arrived and there is no second
// copy to drift. That is the module's whole posture (PropertiesDoor: "one
// library, two doors") applied to the public face.
//
// WITHOUT AN ACCOUNT IS STRUCTURAL, not a setting. Rows come from
// public_vacancies() and photographs from public_vacancy_photos() — both
// SECURITY DEFINER, both granted to anon, and both refuse on their own for a
// door that is unadvertised or occupied. The photo RPC returns ONLY
// kind='listing', so a move-out condition set of somebody's home cannot come
// through it whatever it is asked for. The street is published only when the
// family shows it (the default since DR-0977), and a map only when asked for.
// =============================================================================
import React, { useEffect, useState, useCallback } from 'react';
import { loadVacancyPhotos, loadVacancyPicture } from './cloud.js';
import { applyUrl, shareListingUrl, listingShareText } from './apply-link.js';
import ShareButton from '../../components/ShareButton.jsx';
import Lightbox from '../../components/Lightbox.jsx';
import { stampImage, stampFileName } from '../../lib/brand-stamp.js';
import { BookAStay } from './Booking.jsx';
import { MapOnRequest, NearbyList } from './AreaMap.jsx';
import { addressLine } from './area.js';
import { cadenceChoice } from './cadence.js';
import { PET_CARD_LINE, ASSISTANCE_ANIMAL_NOTICE } from './pet-policy.js';

const ACCENT = '#2F5D50';
// How many pictures the swipeable row shows before "+N" (DR-1236).
const STRIP_MAX = 8;
const serif = { fontFamily: '"Fraunces", serif' };

/**
 * One apartment on the shelf. Its photographs load per-card and independently:
 * a unit whose pictures fail or have none still shows everything else rather
 * than holding up the page or rendering a broken frame.
 */
/**
 * `onApply` — called with this unit's rentalId when the card's Apply control is
 * used, INSTEAD of navigating (DR-0902).
 *
 * Darrell, 2026-10-10, on this exact card: "The image has an apply button that
 * should open the application!!! It does not do that currently!!!"
 *
 * It did not, and the navigation was why. The control was an <a> to
 * applyUrl() -- /properties/?apply=<id> -- which is the right address for a QR
 * code printed and left in a window, and the wrong one for a button on a page
 * the person is ALREADY STANDING ON. It left the app, passed through a
 * redirect that dropped the id (fixed separately, in redirect.js, because the
 * printed cards go through it too), and came back to the same page with
 * nothing opened.
 *
 * So when a caller can open the form itself, it says so by passing onApply and
 * the card asks it to rather than travelling. With no onApply the card keeps
 * the plain link, because a card rendered anywhere else -- a QR sheet, a
 * listing embedded outside the door -- genuinely has nowhere local to open.
 */
/**
 * `openPictures` — a counter; when it rises and the unit's pictures have
 * loaded, the card scrolls into view and opens them (DR-1006: a shared link
 * lands with that unit's pictures open). 0 = the ordinary card.
 */
/**
 * `photos` — the unit's picture list when the caller already read it (the
 * branded door reads every door's list once for its cards AND its hero
 * carousel, DR-1236); undefined means the card reads its own.
 */
export function VacancyCard({ unit, onApply = null, openPictures = 0, photos = undefined }) {
  const rootRef = React.useRef(null);
  const [shots, setShots] = useState(Array.isArray(photos) ? photos : []);
  // null = the caller is reading the list and has not got it yet: the card
  // says "loading", asks nothing, and never prints "Photographs coming" over
  // pictures that are on their way.
  const listPending = photos === null;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(null); // index being shown large, or null
  // A short-stay door takes a stay through its own short form (DR-0930):
  // "Short term rentals need another form" (Darrell, 2026-10-10).
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (Array.isArray(photos)) { setShots(photos); return undefined; }
    if (photos === null || !unit.rentalId) return undefined;
    let on = true;
    loadVacancyPhotos(unit.rentalId).then((r) => { if (on && r.ok) setShots(r.photos || []); });
    return () => { on = false; };
  }, [unit.rentalId, photos]);

  // ONE PICTURE AT A TIME (DR-1016). The list above carries no bytes; the
  // picture on the card (and the next one, so a swipe does not wait) is asked
  // for by id when it is needed, the thumbnail first. Opening a picture large
  // asks for its full image. A row that already carries storage_path (an
  // older list, a test) is used as it is. Each picture is asked for once.
  const [pics, setPics] = useState({}); // id -> { thumb, full }
  const asked = React.useRef(new Set());
  const ask = useCallback((shotRow, size) => {
    if (!shotRow || !shotRow.id || !unit.rentalId) return;
    const key = `${shotRow.id}:${size}`;
    if (asked.current.has(key)) return;
    asked.current.add(key);
    loadVacancyPicture(unit.rentalId, shotRow.id, size).then((r) => {
      if (!r.ok || !r.src) return;
      setPics((cur) => ({ ...cur, [shotRow.id]: { ...(cur[shotRow.id] || {}), [size]: r.src } }));
    });
  }, [unit.rentalId]);
  const srcOf = useCallback((shotRow, size = 'thumb') => {
    if (!shotRow) return '';
    if (shotRow.storage_path) return shotRow.storage_path;
    const p = pics[shotRow.id] || {};
    return size === 'full' ? (p.full || p.thumb || '') : (p.thumb || p.full || '');
  }, [pics]);
  useEffect(() => {
    if (!shots.length) return;
    const cur = shots[i]; const next = shots[(i + 1) % shots.length];
    if (cur && !cur.storage_path) ask(cur, 'thumb');
    if (next && next !== cur && !next.storage_path) ask(next, 'thumb');
    // THE PICTURE ON THE CARD IS SHARP (DR-1533). Darrell, 2026-11-18:
    // "Pictures on the main page is not clear... they are pixelated". The
    // card drew the 640 px thumbnail across a full-width 4:3 frame -- on his
    // tablet about 1,700 device pixels, a 2.5x stretch. The thumbnail still
    // draws first so nothing waits; then the ONE picture on screen asks for
    // its full image and swaps in. The next picture and the strip stay on
    // thumbnails, so DR-1016's one-at-a-time budget holds.
    if (cur && !cur.storage_path) ask(cur, 'full');
  }, [shots, i, ask]);
  // The strip's thumbnails, asked for ONLY once the row is seen on screen.
  // Where the browser cannot say (no IntersectionObserver: a test, an old
  // WebView) nothing extra is asked — DR-1016's budget stands: the first
  // picture and the next, and the strip shows the tiles it already has; a
  // tap on a blank tile selects it and the main picture asks for it.
  const stripRef = React.useRef(null);
  useEffect(() => {
    if (shots.length < 2) return undefined;
    const askStrip = () => { for (const row of shots.slice(0, STRIP_MAX)) if (row && !row.storage_path) ask(row, 'thumb'); };
    const el = stripRef.current;
    if (!el || typeof IntersectionObserver !== 'function') return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { askStrip(); io.disconnect(); }
    }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [shots, ask]);
  useEffect(() => {
    if (open == null || !shots.length) return;
    // The open picture's full image first, then the rest in order so a swipe
    // inside the lightbox finds its picture ready.
    const order = [...shots.slice(open), ...shots.slice(0, open)];
    for (const row of order) if (row && !row.storage_path) ask(row, 'full');
  }, [open, shots, ask]);

  // A SHARED LINK OPENS THE PICTURES (DR-1006). Once the shots are here and
  // the caller asked, scroll the card into view and open the first picture;
  // a unit with no pictures yet is scrolled to and left as it is — nothing is
  // opened that is not there.
  const openedFor = React.useRef(0);
  useEffect(() => {
    if (!openPictures || openedFor.current === openPictures) return;
    if (rootRef.current && typeof rootRef.current.scrollIntoView === 'function') rootRef.current.scrollIntoView({ block: 'start' });
    if (shots.length === 0) return;
    openedFor.current = openPictures;
    setI(0);
    setOpen(0);
  }, [openPictures, shots.length]);

  const shot = shots[i] || null;
  // Every picture opened or saved from a listing carries the Poe Properties
  // band and a QR back to THIS unit (DR-0941) — a forwarded copy advertises.
  const placeName = `${unit.label}${unit.unit ? ` ${unit.unit}` : ''}`;
  const stamp = useCallback((item) => stampImage({ src: item.src, door: placeName, link: applyUrl(unit.rentalId) }), [placeName, unit.rentalId]);
  const size = [
    unit.beds ? `${unit.beds} bed` : null,
    unit.baths ? `${unit.baths} bath` : null,
  ].filter(Boolean).join(' · ');
  const shortStay = unit.offering === 'short-term' || unit.offering === 'both';
  // ANY CADENCE, THE TRUE MONTH BESIDE EACH (DR-1003). Darrell: "$800 a
  // monthly however $200 weekly... sounds the same until you get a 5 week
  // month." Printed only when the door is offered some way other than monthly.
  // Only the co-living cadences are compared (DR-1008); the night stays its own line below.
  const cadence = cadenceChoice({ monthly: unit.rent, weekly: unit.weekly, biweekly: unit.biweekly });

  return (
    <li ref={rootRef} className="border border-[#E8E4DC] bg-white overflow-hidden" data-testid={`vacancy-card-${unit.rentalId || unit.id}`}>
      <div className="aspect-[4/3] w-full bg-[#FAF8F4] flex items-center justify-center overflow-hidden">
        {shot && srcOf(shot) ? (
          /* THE PICTURE OPENS. Darrell, 2026-10-10: "Applications can't review
             the pictures of the place... just a placeholder for one image...
             can't click to see all images" and "image doesn't get bigger...
             fix it so it's intuitive". The Lightbox this opens is the SAME one
             the owner-side photo grids and the Life Gallery already use —
             pinch-zoom, swipe, arrow keys, Esc. It existed; this card simply
             never called it. */
          <button
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1} of ${shots.length} larger`}
            data-testid="vacancy-photo-open"
            className="w-full h-full block cursor-zoom-in focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            <img
              src={srcOf(shot, 'full')}
              alt={shot.caption || `${unit.label}${unit.unit ? ` ${unit.unit}` : ''}`}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </button>
        ) : shot || listPending ? (
          /* The list is here and this picture is on its way (DR-1016): one
             small read, not a broken frame. Or the list itself is on its way. */
          <span className="text-[0.5625rem] uppercase tracking-wider text-[#6B665E] px-2 text-center" role="status" data-testid="vacancy-photo-loading">
            {shot ? `Loading picture ${i + 1} of ${shots.length}` : 'Loading pictures'}
          </span>
        ) : (
          /* Said plainly rather than shown as a broken frame or a stock photo of
             somewhere else — a stand-in picture of a different building is a
             lie a renter would only discover at the door. */
          <span className="text-[0.5625rem] uppercase tracking-wider text-[#6B665E] px-2 text-center">
            Photographs coming
          </span>
        )}
      </div>

      {/* CONTROLS A THUMB CAN HIT, AND EVERY PHOTO REACHABLE.
          What was here: ten-pixel dots, capped at `shots.slice(0, 6)` — so a
          door with ten listing photographs showed six circles and FOUR
          PICTURES NO APPLICANT COULD EVER REACH, however many circles they
          poked. Darrell, 2026-10-10: "Have to push the small circles... image
          doesn't get bigger... fix it so it's intuitive."
          Now: 44px arrows, the real count in words, and a button that opens
          the whole set. Nothing is capped. */}
      {shots.length > 1 && (
        <div className="flex items-center justify-between gap-2 px-1.5 py-1 border-b border-[#F0EDE6]">
          <button
            type="button"
            onClick={() => setI((n) => (n - 1 + shots.length) % shots.length)}
            aria-label="Previous photo"
            data-testid="vacancy-photo-prev"
            className="min-w-[44px] min-h-[44px] text-[#1A1815] hover:bg-[#F0EDE6] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setOpen(i)}
            data-testid="vacancy-photo-seeall"
            className="flex-1 min-h-[44px] text-[0.75rem] text-[#2F5D50] underline hover:bg-[#F0EDE6] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            {`See all ${shots.length} photos — ${i + 1} of ${shots.length}`}
          </button>
          <button
            type="button"
            onClick={() => setI((n) => (n + 1) % shots.length)}
            aria-label="Next photo"
            data-testid="vacancy-photo-next"
            className="min-w-[44px] min-h-[44px] text-[#1A1815] hover:bg-[#F0EDE6] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            ›
          </button>
        </div>
      )}
      {/* A SWIPEABLE ROW OF THE PICTURES (DR-1236). Darrell, 2026-10-27,
          signed out: "if you don't have an account you should be able to just
          see the images". The arrows above walk one picture at a time; this
          row shows the first few at once, a thumb-sized tap each (44px),
          scroll-snapped so a swipe lands on a picture, and the rest behind
          one "+N" that opens the whole set. Each thumbnail is asked for ONLY
          once the row is on screen (DR-1016: the list never carries the
          bytes), so a card below the fold costs nothing until it is reached. */}
      {shots.length > 1 && (
        <div
          ref={stripRef}
          className="flex gap-1.5 overflow-x-auto snap-x snap-mandatory px-1.5 py-1.5 border-b border-[#F0EDE6]"
          style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
          role="list"
          aria-label={`${shots.length} photos`}
          data-testid="vacancy-picture-strip"
        >
          {shots.slice(0, STRIP_MAX).map((row, n) => (
            <button
              key={row.id || n}
              type="button"
              role="listitem"
              onClick={() => setI(n)}
              aria-label={`Show photo ${n + 1} of ${shots.length}`}
              aria-current={n === i ? 'true' : undefined}
              className={`snap-start shrink-0 w-[72px] h-[54px] min-w-[44px] min-h-[44px] rounded-md overflow-hidden bg-[#FAF8F4] border-2 ${n === i ? 'border-[#B85838]' : 'border-transparent'} focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]`}
            >
              {srcOf(row) ? (
                <img src={srcOf(row)} alt={row.caption || `${placeName} photo ${n + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              ) : (
                <span className="block w-full h-full" aria-hidden="true" />
              )}
            </button>
          ))}
          {shots.length > STRIP_MAX && (
            <button
              type="button"
              role="listitem"
              onClick={() => setOpen(STRIP_MAX)}
              aria-label={`See the other ${shots.length - STRIP_MAX} photos`}
              data-testid="vacancy-picture-strip-more"
              className="snap-start shrink-0 w-[72px] h-[54px] min-w-[44px] min-h-[44px] rounded-md bg-[#F0EDE6] text-[#2F5D50] text-[0.75rem] font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
            >
              {`+${shots.length - STRIP_MAX}`}
            </button>
          )}
        </div>
      )}
      {open != null && (
        <Lightbox
          items={shots.map((p, n) => ({
            src: srcOf(p, 'full'),
            alt: p.caption || placeName,
            caption: p.caption || '',
            fileName: stampFileName(placeName, n + 1),
          }))}
          index={open}
          onClose={() => setOpen(null)}
          stamp={stamp}
        />
      )}

      <div className="p-2.5">
        <div className="text-[0.875rem] text-[#1A1815] leading-snug" style={serif}>
          {/* The unit once: a name that already says "Apt 2" is not followed by "· Apt 2". */}
          {unit.label}{unit.unit && !String(unit.label || '').toLowerCase().includes(unit.unit.toLowerCase()) ? ` · ${unit.unit}` : ''}
        </div>
        {/* THE STREET, WHEN THE FAMILY SHOWS IT (DR-0977). Printed unless the
            name above already says it ("805 North Prospect Avenue" twice is
            noise). */}
        {unit.street && !String(unit.label || '').toLowerCase().includes(unit.street.toLowerCase()) && (
          <div className="text-[0.75rem] text-[#1A1815]" data-testid="vacancy-street">{unit.street}</div>
        )}
        {unit.where && <div className="text-[0.75rem] text-[#5A5751]">{unit.where}</div>}
        {/* A SHORT-STAYS-ONLY SEASON SAYS SO (DR-1009): no month, no "rent on
            request" that implies a lease; the night and the calendar are the
            offer. The lease prices wait on the row for their season. */}
        <div className="text-[0.8125rem] text-[#1A1815] mt-1" data-testid="vacancy-rent">
          {unit.offering === 'short-term' ? 'Short stays only' : unit.rent != null ? `$${unit.rent.toFixed(0)}/mo` : 'Rent on request'}
          {size ? ` · ${size}` : ''}
        </div>
        {/* A SHARED HOME SAYS SO, ABOVE THE PRICE (DR-0952).
            Darrell, 2026-10-11: "It should be noted this is a co-living
            situation!!!!!" — and his own card read "1-bed multi-family in
            Champaign, Illinois" for a BED in an apartment with housemates.
            Somebody books that expecting their own place and arrives with
            their things in a car. The cost of the omission is not a lost
            click. It is said plainly and early, not buried under the rent. */}
        {unit.sharedHome && (
          <div className="text-[0.75rem] text-[#1A1815] mt-1 leading-snug" data-testid="vacancy-shared-home">
            {/* A BED IS IN A SHARED BEDROOM, TWO TO A ROOM (DR-1003). Darrell,
                2026-10-13: "bedroom shared, 2 to a room" — said before anyone
                books a bed expecting a door of their own. */}
            <strong>{unit.rentableLevel === 'room' ? 'A private room in a shared home.' : 'A bed in a shared bedroom, two to a room, in a shared home.'}</strong>
            {' '}You would have housemates; the kitchen and bathroom are shared.
          </div>
        )}
        {/* Only when somebody has actually said. NULL is not "no" (DR-0952). */}
        {unit.utilities === true && (
          <div className="text-[0.75rem] text-[#2F5D50]" data-testid="vacancy-utilities">All utilities paid.</div>
        )}
        {unit.utilities === false && (
          <div className="text-[0.75rem] text-[#5A5751]" data-testid="vacancy-utilities">Not included: the tenant pays their own utilities.</div>
        )}
        {/* THE PET POLICY, ON THE CARD (pet-policy.js, 2026-12-20). It is a
            lease term, so a short-stays-only door does not print it. The
            assistance-animal sentence travels with the charges every time:
            a deposit printed alone tells a person with a service animal that
            the deposit is theirs to pay, and it is not. */}
        {unit.offering !== 'short-term' && (
          <div className="text-[0.75rem] mt-1 leading-snug" data-testid="vacancy-pets">
            <div className="text-[#1A1815]">{PET_CARD_LINE}</div>
            <div className="text-[#5A5751]">{ASSISTANCE_ANIMAL_NOTICE}</div>
          </div>
        )}
        {cadence.line && (
          <div className="text-[0.75rem] text-[#1A1815] mt-1 leading-snug" data-testid="vacancy-cadence">{cadence.line}</div>
        )}
        {cadence.deal && (
          <div className="text-[0.75rem] text-[#2F5D50] leading-snug" data-testid="vacancy-deal">{cadence.deal}</div>
        )}
        {/* WHAT THE BUILDING OFFERS (DR-1003): "805 laundry in the entry" —
            the building's, shared by every door in it, lent by the database to
            a door that stored none. */}
        {unit.buildingNote && (
          <div className="text-[0.75rem] text-[#5A5751] mt-1 leading-snug" data-testid="vacancy-building">The building: {unit.buildingNote}</div>
        )}
        {shortStay && (
          <div className="text-[0.75rem] text-[#5A5751]">
            Short stay welcome{unit.nightly ? ` · $${unit.nightly.toFixed(0)}/night` : ''}
          </div>
        )}
        {unit.note && <p className="text-[0.75rem] text-[#5A5751] mt-1 leading-snug">{unit.note}</p>}
        {/* A MAP WHEN ASKED FOR (DR-0977). "I only want a map when I want
            it" -- no tile and no lookup until the visitor taps. The family's
            nearby lines are words and cost nothing, so they stay. */}
        <NearbyList lines={unit.nearby} />
        <MapOnRequest
          area={unit.area}
          query={unit.street ? addressLine({ street: unit.street, city: unit.city, state: unit.state }) : ''}
          where={unit.where}
          streetShown={Boolean(unit.street)}
          nearby={unit.nearby}
        />
        {/* SAY WHICH IT IS (0158). Until 2026-08-28 every card printed "the exact
            address is given by a person, not published here" while the label
            above it WAS the street — display_name is the address on all twelve
            doors. A card now states the truth about itself: shown, or held
            until you ask. Neither sentence is decoration; one of them is always
            a claim the database is enforcing. */}
        {unit.addressShown === false && (
          <p className="text-[0.75rem] text-[#5A5751] mt-1 leading-snug">
            Address shared when you apply — nothing to sign up for.
          </p>
        )}
        {shortStay && (
          <button
            type="button"
            onClick={() => setBooking((b) => !b)}
            className="mt-2 mr-2 inline-flex items-center text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
            style={{ borderColor: ACCENT, background: ACCENT }}
            data-testid="book-a-stay-open"
          >{booking ? 'Close the calendar' : 'Book a stay — no account needed'}</button>
        )}
        {/* Both doors on a short-stay place (DR-0930 + #2098): nights through
            the short stay form, a lease through the application, which
            opens in place. */}
        {/* THE LISTING TRAVELS (DR-1006): one tap into whatever they already
            use; the address posted is the static preview page with this
            unit's own picture and name in its tags. */}
        <span data-testid="vacancy-share" className="inline-block mr-2 align-middle">
          <ShareButton
            label="Share this listing"
            title={`Share ${placeName}`}
            payload={() => ({ title: placeName, text: listingShareText(unit), url: shareListingUrl(unit.rentalId) })}
          />
        </span>
        {/* An application is for a lease; a short-stays-only door offers none (DR-1009). */}
        {unit.offering === 'short-term' ? null : onApply ? (
          <button
            type="button"
            onClick={() => onApply(unit.rentalId)}
            data-testid="vacancy-apply"
            className="mt-2 inline-flex items-center text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border text-[#2F5D50] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
            style={{ borderColor: ACCENT }}
          >Apply — no account needed</button>
        ) : (
          <a
            href={applyUrl(unit.rentalId)}
            data-testid="vacancy-apply"
            className="mt-2 inline-flex items-center text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border text-[#2F5D50]"
            style={{ borderColor: ACCENT }}
          >Apply — no account needed</a>
        )}
        {booking && <BookAStay rentalId={unit.rentalId} placeName={placeName} rate={unit.nightly} />}
      </div>
    </li>
  );
}
