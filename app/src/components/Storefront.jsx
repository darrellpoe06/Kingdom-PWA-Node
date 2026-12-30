// =============================================================================
// Storefront — the store's public face, on our own door (DR-1449)
// =============================================================================
// Darrell 2026-11-12, with a Payhip link: "Make our store have this
// capability", then "can we do it sovereign?" This is the sovereign page: no
// account to browse; the seller's name, line and bio first; then everything
// for sale in one list from the sources the house already keeps
// (store-catalog.js); a share link for the store and for each product; and a
// buyer sent back here with their book the moment Stripe clears the card
// (instant-delivery.js). What can really be bought is the SERVER's answer
// (GET /api/checkout), never a build flag. Themed classes, never inline hex.
// =============================================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SectionTitle } from './shared.jsx';
import ShareButton from './ShareButton.jsx';
import PoeTechPlusButton from './PoeTechPlusButton.jsx';
import { supabase } from '../lib/supabase.js';
import { STORE_PROFILE, storeUrl, storeShareText, productFromSearch } from '../lib/store-profile.js';
import { storefrontItems, storefrontCounts, readOpen, PROCESSOR_LABEL } from '../lib/store-catalog.js';
import { loadCatalog, loadOverrides } from '../lib/book-catalog.js';
import { listOpenWorkshops, startSeatCheckout, saySeatError } from '../lib/workshops.js';
import { buildBookCheckoutRequest, executeCheckout, checkoutEndpoint, PROCESSOR_NOTE } from '../lib/checkout-seam.js';
import { ensureSubscriber, loadSubscriber, saveSubscriber, entitledToBook } from '../lib/entitlements.js';
import { deliveryRefFromSearch, deliveryReturnPaths, readDelivery, applyDelivery, sayDeliveryError } from '../lib/instant-delivery.js';
import { lessonHere } from '../lib/lesson-here.js';
import { PLUS_LABEL } from '../lib/poetech-plus.js';
import { readReviewSummaries } from '../lib/book-reviews.js';
import { Stars } from './BookReviews.jsx';

const btn =
  'inline-flex items-center text-[0.8125rem] px-3.5 py-2 min-h-[44px] border font-semibold focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-60';
const eyebrow = 'text-[0.8125rem] uppercase tracking-wider font-semibold text-[#B85838] mb-2';
const serif = { fontFamily: '"Fraunces", serif' };
export const PRICE_BESIDE_MAX = 10;
export const COURSES_FIRST = 8;
// EASY ON THE EYES (DR-1637; Darrell 2026-11-24: "The words look condensed...
// Can't read the title of the book as good... it should be easy and nice on
// the eyes"). Measured before: titles 16px, subtitles 11px italic, blurbs
// 12px. Now, in rem so large print still scales them: a book's title 1.375,
// a course's 1.1875, body 0.9375 with relaxed leading, the smallest words
// 0.8125, no italics below 1rem, 44px buttons, more air in and between cards.
const nowIso = () => new Date().toISOString();
const KIND_LABEL = { book: 'Books', bundle: 'Bundles', course: 'Courses', workshop: 'Workshops', membership: 'Membership' };
const KIND_ORDER = ['book', 'bundle', 'course', 'workshop', 'membership'];

/** The delivery panel: what the buyer just got, and the downloads the app builds. */
export function DeliveredPanel({ delivery, onDownload }) {
  if (!delivery) return null;
  if (!delivery.ok)
    return (
      <p className="text-[0.875rem] leading-normal border p-3 mb-3 border-[#E8E4DC] bg-[#FAF8F4] text-[#1A1815]" role="status" data-testid="delivery-failed">
        {sayDeliveryError(delivery.error)}
      </p>
    );
  return (
    <div className="border p-3 mb-3 border-[#B85838] bg-[#FAF8F4]" role="status" data-testid="delivered">
      <div className={eyebrow}>Yours now</div>
      <p className="text-base text-[#1A1815]" style={serif}>
        Thank you. {delivery.grants.length > 1 ? `${delivery.grants.length} books are` : 'Your book is'} in your library on this device
        {delivery.email ? `, and the receipt went to ${delivery.email}` : ''}.
      </p>
      <div className="flex flex-wrap gap-2 mt-2">
        {delivery.grants.map((id) => (
          <span key={id} className="inline-flex flex-wrap gap-1 items-center text-[0.8125rem] text-[#1A1815]">
            <span className="font-semibold">{id}</span>
            {onDownload &&
              ['epub', 'html', 'md'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onDownload(id, k)}
                  className={`${btn} border-[#1A1815] text-[#1A1815]`}
                  data-testid={`download-${k}`}
                >
                  .{k}
                </button>
              ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Storefront({
  email = '',
  onReadProduct = null,
  onDownloadProduct = null,
  client = supabase,
  fetchImpl,
  nowIsoFn = nowIso,
  search = null,
}) {
  const userKey = email || 'anon';
  const [sub, setSub] = useState(() => loadSubscriber(userKey));
  const [open, setOpen] = useState({ books: [], subscriptions: [], processors: [] });
  const [events, setEvents] = useState([]);
  const [token, setToken] = useState('');
  const [note, setNote] = useState('');
  const [delivery, setDelivery] = useState(null);
  const [busy, setBusy] = useState('');
  const [stars, setStars] = useState({});
  const loc = typeof window !== 'undefined' ? window.location : { pathname: '/poetech-app/', search: '' };
  const qs = search !== null ? search : loc.search || '';
  const wanted = productFromSearch(qs);

  useEffect(() => {
    setSub(ensureSubscriber(userKey, nowIsoFn()));
  }, [userKey, nowIsoFn]);
  useEffect(() => {
    let alive = true;
    readOpen({ fetchImpl }).then((o) => alive && setOpen(o));
    listOpenWorkshops(client, nowIsoFn()).then((r) => alive && r.ok && setEvents(r.events));
    readReviewSummaries(client).then((r) => alive && r.ok && setStars(r.byProduct));
    Promise.resolve(client && client.auth ? client.auth.getSession() : { data: null })
      .then(({ data }) => alive && setToken((data && data.session && data.session.access_token) || ''))
      .catch(() => {});
    // A return from Stripe carries session_id; from Square, square_order (DR-1451).
    const ref = deliveryRefFromSearch(qs);
    if (ref) {
      readDelivery(ref, { fetchImpl }).then((d) => {
        if (!alive) return;
        setDelivery(d);
        if (d.ok)
          setSub((s) => {
            const next = applyDelivery(s, d);
            saveSubscriber(userKey, next);
            return next;
          });
      });
    }
    return () => {
      alive = false;
    };
  }, [client, fetchImpl, nowIsoFn, qs, userKey]);

  const items = useMemo(() => storefrontItems({ books: loadCatalog(), overrides: loadOverrides(), events, open }), [events, open]);
  const counts = useMemo(() => storefrontCounts(items), [items]);
  const grouped = useMemo(() => KIND_ORDER.map((k) => ({ kind: k, items: items.filter((i) => i.kind === k) })).filter((g) => g.items.length), [items]);
  // THE COURSE SHELF IS READ BY AREA, EIGHT AT A TIME (DR-1637): forty-five
  // cards in one scroll is the "scroll of death" he named. The areas are the
  // courses' own departments, counted; a linked course is never hidden.
  const [area, setArea] = useState('all');
  const [allCourses, setAllCourses] = useState(false);
  const courseAreas = useMemo(() => {
    const m = new Map();
    for (const i of items) if (i.kind === 'course') m.set(i.course.department, (m.get(i.course.department) || 0) + 1);
    return [...m.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [items]);
  const shownOf = (g) => {
    if (g.kind !== 'course') return g.items;
    if (area !== 'all') return g.items.filter((i) => i.course.department === area);
    if (allCourses || (wanted && g.items.some((i) => i.id === wanted))) return g.items;
    return g.items.slice(0, COURSES_FIRST);
  };
  const hiddenCourses = (g) => (g.kind === 'course' && area === 'all' ? g.items.length - shownOf(g).length : 0);

  // Two processors, one seam (DR-1451): the server names what is open, the
  // owner's choice first; a second one is offered beside it. The request
  // names the processor; the server holds every price and key.
  const processors = Array.isArray(open.processors) ? open.processors : [];
  const primary = processors[0] || '';
  const alternate = processors[1] || '';
  const buyBook = useCallback(
    async (it, processor = '') => {
      setBusy(it.id);
      setNote('');
      const { successUrl, cancelUrl } = deliveryReturnPaths(loc.pathname, qs);
      const built = buildBookCheckoutRequest(it.product, sub, { successUrl, cancelUrl, nowIso: nowIsoFn() });
      const req = processor ? { ...built, processor } : built;
      const res = await executeCheckout(req, { config: { enabled: it.buyable, endpoint: checkoutEndpoint() }, fetchImpl, token });
      setBusy('');
      if (res.ok && res.url) {
        try {
          window.location.assign(res.url);
        } catch {
          /* the note tells the truth */
        }
        return;
      }
      setNote(
        it.buyable
          ? `Checkout could not start (${res.error || 'no answer'}). Nothing was charged.`
          : `Checkout for "${it.title}" is not open yet. ${PROCESSOR_NOTE}`
      );
    },
    [sub, loc.pathname, qs, nowIsoFn, fetchImpl, token]
  );

  const seat = useCallback(
    async (it) => {
      setBusy(it.id);
      setNote('');
      const r = await startSeatCheckout({ token, eventId: it.id, pathname: loc.pathname, search: qs, fetchImpl, processor: primary });
      setBusy('');
      if (r.url) {
        try {
          window.location.assign(r.url);
        } catch {
          /* noop */
        }
        return;
      }
      setNote(saySeatError(r.error));
    },
    [token, loc.pathname, qs, fetchImpl, primary]
  );

  const shareUrl = storeUrl({ origin: loc.origin });
  return (
    <div className="w-full" data-testid="storefront" data-total={counts.total}>
      <SectionTitle eyebrow="Store">{STORE_PROFILE.name}</SectionTitle>
      <header className="border p-4 mb-5 border-[#E8E4DC] bg-white" data-testid="store-profile">
        <div className="text-[1.25rem] leading-snug font-semibold text-[#1A1815]" style={serif}>
          {STORE_PROFILE.seller}
        </div>
        <div className="text-[0.9375rem] leading-normal mt-0.5 text-[#5A5751]">{STORE_PROFILE.tagline}</div>
        <p className="text-[0.9375rem] leading-relaxed mt-2 text-[#1A1815]">{STORE_PROFILE.bio}</p>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {STORE_PROFILE.links.map((l) => (
            <a key={l.href} href={l.href} className={`${btn} border-[#E8E4DC] text-[#5A5751]`}>
              {l.label}
            </a>
          ))}
          <ShareButton payload={{ url: shareUrl, text: storeShareText(), title: STORE_PROFILE.name }} label="Share the store" />
        </div>
        <p className="text-[0.8125rem] mt-3 text-[#5A5751]" data-testid="store-counts">
          {counts.book} books · {counts.bundle} bundles · {counts.course} courses · {counts.workshop} workshops open · {counts.membership} membership
        </p>
      </header>

      <DeliveredPanel delivery={delivery} onDownload={onDownloadProduct ? (id, k) => onDownloadProduct(id, k) : null} />
      {note && (
        <p className="text-[0.875rem] leading-normal border p-3 mb-3 border-[#E8E4DC] bg-[#FAF8F4] text-[#1A1815]" role="status" data-testid="store-note">
          {note}
        </p>
      )}
      <p className="text-[0.8125rem] leading-normal mb-4 text-[#5A5751]">
        Have a code? Enter it on the checkout page. Every book downloads as .epub, .html or .md the moment it is yours.
      </p>

      {grouped.map((g) => (
        <section key={g.kind} className="mb-5" data-testid={`store-${g.kind}`}>
          <div className={eyebrow}>{KIND_LABEL[g.kind]}</div>
          {g.kind === 'course' && (
            <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Show courses for" data-testid="store-course-areas">
              {[{ label: 'all', count: g.items.length }, ...courseAreas].map((a) => (
                <button
                  key={a.label}
                  type="button"
                  aria-pressed={area === a.label}
                  onClick={() => setArea(a.label)}
                  className={`${btn} ${area === a.label ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#1A1815] bg-white'}`}
                  data-testid={`store-area-${a.label === 'all' ? 'all' : a.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                >
                  {a.label === 'all' ? 'All areas' : a.label} · {a.count}
                </button>
              ))}
            </div>
          )}
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {shownOf(g).map((it) => {
              const owned =
                it.kind === 'book'
                  ? entitledToBook(sub, it.product, nowIsoFn())
                  : it.kind === 'bundle'
                    ? it.grants.every((id) => entitledToBook(sub, { id, tierIncluded: [] }, nowIsoFn()))
                    : false;
              const highlight = wanted && wanted === it.id;
              // A WORD OF PRICE SITS BESIDE THE TITLE; A SENTENCE SITS UNDER IT (DR-1637).
              // "Included with PoeTech+ ($39/mo)" beside a title took the row and
              // left the title one word to a line (Darrell's screen, 2026-11-24).
              const price = owned ? 'Yours' : it.priceLabel;
              const longPrice = String(price || '').length > PRICE_BESIDE_MAX;
              return (
                <li
                  key={it.id}
                  className={`border bg-white p-4 ${highlight ? 'border-[#B85838]' : 'border-[#E8E4DC]'}`}
                  data-testid="store-item"
                  data-kind={it.kind}
                  data-id={it.id}
                  data-buyable={it.buyable ? 'yes' : 'no'}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-2xl" aria-hidden="true">
                      {it.coverEmoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`${it.kind === 'book' || it.kind === 'bundle' ? 'text-[1.375rem]' : 'text-[1.1875rem]'} leading-snug font-semibold text-[#1A1815]`}
                        style={serif}
                        data-testid="store-title"
                      >
                        {it.title}
                      </div>
                      {it.subtitle && <div className="text-[0.875rem] leading-normal mt-1 text-[#5A5751]">{it.subtitle}</div>}
                      {longPrice && (
                        <div className="text-[0.875rem] font-semibold text-[#B85838] mt-1.5" data-testid="store-price" data-placed="below">
                          {price}
                        </div>
                      )}
                      {it.blurb && <p className="text-[0.9375rem] leading-relaxed mt-2 text-[#1A1815]">{it.blurb}</p>}
                      {it.kind === 'book' && (
                        <div className="mt-1">
                          <Stars productId={it.id} cloud={stars[it.id] || null} />
                        </div>
                      )}
                    </div>
                    {!longPrice && (
                      <div className="text-[1.0625rem] font-semibold text-[#B85838] shrink-0" data-testid="store-price" data-placed="beside">
                        {price}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    {(it.kind === 'book' || it.kind === 'bundle') &&
                      (owned ? (
                        <>
                          {onReadProduct && it.kind === 'book' && (
                            <button type="button" onClick={() => onReadProduct(it.product)} className={`${btn} text-white bg-[#1A1815] border-[#1A1815]`}>
                              Read
                            </button>
                          )}
                          {onDownloadProduct &&
                            (it.kind === 'book' ? [it.id] : it.grants).map((id) => (
                              <button key={id} type="button" onClick={() => onDownloadProduct(id, 'epub')} className={`${btn} border-[#1A1815] text-[#1A1815]`}>
                                Download .epub
                              </button>
                            ))}
                        </>
                      ) : it.buyable ? (
                        <>
                          <button
                            type="button"
                            disabled={busy === it.id}
                            onClick={() => buyBook(it, primary)}
                            className={`${btn} text-white bg-[#B85838] border-[#B85838]`}
                            data-testid="buy"
                            data-processor={primary}
                          >
                            {busy === it.id
                              ? 'Opening checkout…'
                              : it.pricing.kind === 'pwyw' && primary !== 'square'
                                ? 'Name your price'
                                : `Buy ${it.priceLabel}`}
                          </button>
                          {alternate && (
                            <button
                              type="button"
                              disabled={busy === it.id}
                              onClick={() => buyBook(it, alternate)}
                              className={`${btn} border-[#1A1815] text-[#1A1815]`}
                              data-testid="buy-alternate"
                              data-processor={alternate}
                            >
                              Pay with {PROCESSOR_LABEL[alternate]}
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-[0.8125rem] text-[#5A5751]" data-testid="not-open">
                          Checkout opens soon.
                        </span>
                      ))}
                    {it.kind === 'course' && (
                      <a
                        href={lessonHere({ courseKey: it.course.key, course: { meta: { category: it.course.department } } })}
                        className={`${btn} border-[#1A1815] text-[#1A1815]`}
                      >
                        Open course
                      </a>
                    )}
                    {it.kind === 'workshop' &&
                      (it.buyable ? (
                        token ? (
                          <button
                            type="button"
                            disabled={busy === it.id}
                            onClick={() => seat(it)}
                            className={`${btn} text-white bg-[#1A1815] border-[#1A1815]`}
                            data-testid="take-a-seat"
                          >
                            {busy === it.id ? 'Opening checkout…' : 'Take a seat'}
                          </button>
                        ) : (
                          <span className="text-[0.8125rem] text-[#5A5751]">Sign in to take a seat.</span>
                        )
                      ) : (
                        <span className="text-[0.8125rem] text-[#5A5751]">Every seat is taken.</span>
                      ))}
                    {it.kind === 'membership' && <PoeTechPlusButton client={client} fetchImpl={fetchImpl} />}
                    <ShareButton
                      payload={{ url: storeUrl({ origin: loc.origin, productId: it.id }), text: storeShareText(it), title: it.title }}
                      label="Share"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          {g.kind === 'course' && hiddenCourses(g) > 0 && (
            <button
              type="button"
              onClick={() => setAllCourses(true)}
              className={`${btn} mt-2 border-[#E8E4DC] text-[#1A1815] bg-white`}
              data-testid="store-courses-more"
            >
              Show the other {hiddenCourses(g)} courses
            </button>
          )}
        </section>
      ))}
      {!grouped.length && (
        <p className="text-[0.875rem] text-[#5A5751]" data-testid="store-empty">
          Nothing is on the shelf yet.
        </p>
      )}
      <p className="text-[0.8125rem] leading-normal mt-5 text-[#5A5751]">
        Membership opens the deeper levels; the Word's own courses stay free. {PLUS_LABEL} is managed from the app.
      </p>
    </div>
  );
}
