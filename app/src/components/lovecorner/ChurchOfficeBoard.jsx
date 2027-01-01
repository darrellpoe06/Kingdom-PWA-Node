// =============================================================================
// ChurchOfficeBoard — what the church office published on its website, shown
// in the app (DR-1550): the month's calendar, the latest Letter from BG and
// the current-events flyers, read through /api/church-site. Nothing here is
// typed by hand: every picture is the office's own, and the board says when
// it was read. No news read → the board renders nothing (never a guess).
// =============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { CardRow } from '../OpenRow.jsx';
import { loadChurchSite, digestHasNews, siteIsTheChurchs } from '../../lib/church-site.js';
import { currentFlyers } from '../../lib/church-flyers.js';
import { upcomingEvents, longDate } from '../../lib/church-calendar.js';
import { BTN } from '../wall/wall-look.js';
import { PictureViewer } from '../WallPicture.jsx';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

/** The site's digest for a church record whose site IS the church's own website; null while loading, when disabled, or when nothing read. */
export function useChurchSite(site, loader = loadChurchSite) {
  const enabled = siteIsTheChurchs(site);
  const [digest, setDigest] = useState(null);
  useEffect(() => {
    if (!enabled) {
      setDigest(null);
      return undefined;
    }
    let cancelled = false;
    const read = (again) =>
      Promise.resolve()
        .then(() => loader())
        .then((d) => {
          if (!cancelled && (d || !again)) setDigest(d);
        })
        .catch(() => {
          if (!cancelled && !again) setDigest(null);
        });
    read(false);
    // Coming back to the app reads the website again, so an update shows without a refresh. A read that fails leaves what is there.
    const back = () => document.visibilityState === 'visible' && read(true);
    document.addEventListener('visibilitychange', back);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', back);
    };
  }, [enabled, loader]);
  return digest;
}

function readAt(iso) {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function Picture({ item, alt, caption, onOpen, testid }) {
  return (
    <figure className="lc-office-fig" data-testid={testid}>
      <button type="button" className={`lc-office-pic ${FOCUS}`} onClick={() => onOpen({ src: item.src, alt })} aria-label={`${alt}: open full size`}>
        <img src={item.src} alt={alt} loading="lazy" decoding="async" />
      </button>
      <figcaption className="lc-office-cap">{caption}</figcaption>
    </figure>
  );
}

/**
 * The picture, large. It opens in the window at the reader's own text-size step (a picture's lettering cannot be re-set, so the
 * picture itself is made bigger, DR-1575), scrolls both ways, and carries every other way to fit it, full screen or not (DR-2527).
 */
export function FullPicture({ open, onClose, closeRef }) {
  return (
    <PictureViewer
      src={open.src}
      alt={open.alt}
      onClose={onClose}
      closeRef={closeRef}
      testid="church-office-full"
      close-testid="church-office-close"
      scroll-testid="church-office-scroll"
      img-testid="church-office-full-img"
      full-aria-label={`${open.alt}, full screen`}
    />
  );
}

export default function ChurchOfficeBoard({ digest, events = [], todayKey = '', heading = 'From the church office', onMore = null }) {
  const [open, setOpen] = useState(null);
  const closeRef = useRef(null);
  useEffect(() => {
    if (open && closeRef.current) closeRef.current.focus();
  }, [open]);
  if (!digestHasNews(digest)) return null;
  const when = readAt(digest.fetchedAt);
  // A flyer whose day has passed is not a current event (DR-2267).
  const flyers = currentFlyers(digest.events ? digest.events.flyers : [], events, todayKey);
  const next = todayKey ? upcomingEvents(events, todayKey).slice(0, 4) : [];
  const strip = (list) =>
    list.length > 0 && (
      <CardRow what="flyers" slides="lc-office-strip" wraps="lc-office-all">
        {list.map((f) => (
          <Picture key={f.path} item={f} alt={`${f.name} flyer`} caption={f.name} onOpen={setOpen} testid="church-office-flyer" />
        ))}
      </CardRow>
    );
  return (
    <section className="lc-sec lc-office" aria-labelledby="lc-office-h" data-testid="church-office-board">
      <div className="lc-sec-h">
        <h3 id="lc-office-h" className="lc-h2">
          {heading}
        </h3>
        {when && (
          <small className="lc-small" data-testid="church-office-read-at">
            Read from the church website · {when}
          </small>
        )}
      </div>
      {onMore && (
        <button type="button" className={`${BTN} focus:outline mb-3`} onClick={onMore} data-testid="church-office-more">
          Class points, Bible trivia and more
        </button>
      )}
      <div className="lc-office-grid">
        {digest.calendar && (
          <Picture
            item={digest.calendar}
            alt={`${digest.calendar.label} church calendar`}
            caption={`${digest.calendar.label} · the month's calendar`}
            onOpen={setOpen}
            testid="church-office-calendar"
          />
        )}
        {digest.letter && (
          <Picture
            item={digest.letter}
            alt={`${digest.letter.label} from Bishop Gwin`}
            caption={`Letters from BG · ${digest.letter.label}`}
            onOpen={setOpen}
            testid="church-office-letter"
          />
        )}
      </div>
      {(next.length > 0 || (digest.events && (digest.events.flyers.length > 0 || digest.events.intro))) && (
        <div className="lc-office-events" data-testid="church-office-events">
          <b className="lc-h3">{next.length > 0 || flyers.current.length > 0 ? 'Coming up' : 'Flyers from the office'}</b>
          {next.length > 0 && (
            <ul className="lc-p" data-testid="church-office-next">
              {next.map((e) => (
                <li key={e.id}>
                  <strong>{e.name}</strong>: {longDate(e.date)}
                  {e.time ? `, ${e.time}` : ''}
                </li>
              ))}
            </ul>
          )}
          {flyers.current.length > 0 && digest.events.intro && <p className="lc-p">{digest.events.intro}</p>}
          {strip(flyers.current)}
          {flyers.latest && (
            <>
              <p className="lc-p">The latest flyer the office posted:</p>
              {strip([flyers.latest])}
            </>
          )}
          {flyers.earlier.length > 0 && (
            <details data-testid="church-office-earlier">
              <summary className={`lc-p cursor-pointer min-h-[44px] ${FOCUS}`}>Earlier flyers ({flyers.earlier.length})</summary>
              {strip(flyers.earlier)}
            </details>
          )}
        </div>
      )}
      {open && <FullPicture open={open} onClose={() => setOpen(null)} closeRef={closeRef} />}
    </section>
  );
}
