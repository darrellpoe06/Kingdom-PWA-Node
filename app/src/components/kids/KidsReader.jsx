// The kids' lesson, page by page, with Read to me at the top (DR-2398). The picture, one
// big number (the page, the only count a child sees) and its words share the screen. Read to me opens the whole screen, lights each
// sentence as it is heard, and turns the page by itself. Text size and speed are on the same
// bar, because the whole screen covers the header where they live.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { segmentText } from '../../lib/tts.js';
import { stepTextSizeKey, useTextSize } from '../../lib/text-size.js';
import VerseChips from '../VerseChips.jsx';
import { KidsIcon, KZ_FOCUS } from './GuideArt.jsx';
import ReadBar from '../learn-studio/ReadBar.jsx';
import { GRACE_WPM } from '../../lib/test-integrity.js';
import { countWords } from '../../lib/reading-clock.js';

const BASE = (import.meta.env && import.meta.env.BASE_URL) || '/';
/** The reader made no sound at all when it "finished" sooner than this. */
const MIN_READ_MS = 500;
const BREATH_MS = 550;
/** The lesson's own picture; a lesson without one shows the guides instead. */
export const lessonPicture = (id) => (/^ll\d/.test(String(id || '')) ? `${BASE}learn-thumbs/living-lessons/${id}/w1280.webp` : '');

/** The A− and A+ a full screen needs of its own (Darrell: "we can't adjust the text size in this format"). */
export function TextSizePair() {
  const [size, setSize] = useTextSize();
  const down = stepTextSizeKey(size, -1);
  const up = stepTextSizeKey(size, 1);
  return (
    <span className="kz-pair" role="group" aria-label="Size of the words">
      <button
        type="button"
        className={`kz-act plain ${KZ_FOCUS}`}
        aria-label="Smaller words"
        disabled={down === size}
        onClick={() => setSize(down)}
        data-testid="kids-text-smaller"
      >
        A−
      </button>
      <button
        type="button"
        className={`kz-act plain ${KZ_FOCUS}`}
        aria-label="Bigger words"
        disabled={up === size}
        onClick={() => setSize(up)}
        data-testid="kids-text-bigger"
      >
        A+
      </button>
    </span>
  );
}

/** The page's words in the sentences the reader speaks; `title` marks the ones in its heading. */
export function sentencesOnPage(page) {
  const title = page.heading || '';
  let from = 0;
  return segmentText(page.text).map((s) => {
    const start = page.text.indexOf(s, from);
    if (start >= 0) from = start + s.length;
    return { s, title: title.length > 0 && start >= 0 && start < title.length };
  });
}

function Page({ page, count, on, active, onHear, canHear }) {
  const parts = useMemo(() => sentencesOnPage(page), [page]);
  // The one being heard is lit.
  const show = (title) =>
    parts.map((p, i) =>
      p.title === title ? (
        <React.Fragment key={i}>
          <span className={`kz-sent${i === on ? ' on' : ''}`} data-sentence={i}>
            {p.s}
          </span>{' '}
        </React.Fragment>
      ) : null
    );
  const verse = page.kind === 'verse';
  return (
    <div
      className={`kz-rd-page${active ? ' now' : ''}`}
      data-n={count}
      data-testid={verse ? 'adventure-verse' : 'kids-page'}
      aria-current={active ? 'true' : undefined}
    >
      <div className="kz-rd-head">
        <b className={`kz-num${verse ? ' star' : ''}`} data-testid="kids-number" aria-hidden="true">
          {count}
        </b>
        <div className="kz-rd-lead">
          {verse && <span className="kz-rd-word">The Word first</span>}
          {page.heading && <h3 className="kz-rd-title">{show(true)}</h3>}
        </div>
        {onHear && (
          <button type="button" className={`kz-act blue kz-hear ${KZ_FOCUS}`} onClick={onHear} disabled={!canHear} aria-label="Read this part to me">
            <KidsIcon name="speaker" />
          </button>
        )}
      </div>
      <p className={`kz-rd-words${verse ? ' verse' : ''}`}>{show(false)}</p>
      {verse && page.ref && <span className="kz-ref">{page.ref} · KJV</span>}
      {page.refs && page.refs.length > 0 && <VerseChips refs={page.refs} tone="word" lead className="mt-1.5" />}
    </div>
  );
}

export default function KidsReader({ pages, title = '', lessonId = '', scroll = false, minutes = 0, tts, fallback = null, onPage = null, onFinish = null, onHeard = null, onReach = null }) {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(false);
  const [full, setFull] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [noPicture, setNoPicture] = useState(false);
  const box = useRef(null);
  const textRef = useRef(null);
  const was = useRef(false);
  const since = useRef(0);
  const breath = useRef(null);
  const touch = useRef(null);
  const heard = useRef(new Set()); // the pages read aloud to their end, in any order, across stops
  const last = pages.length - 1;
  const now = Math.min(at, last);
  const reading = !!(tts && tts.isReading);
  const paused = !!(tts && tts.isPaused);
  const can = !!(tts && tts.supported);
  const src = lessonPicture(lessonId);

  const hush = () => {
    if (breath.current) clearTimeout(breath.current);
    breath.current = null;
    was.current = false;
    if (reading) tts.stop();
  };
  const say = (i) => {
    since.current = Date.now();
    was.current = false;
    setQuiet(false);
    tts.speak(pages[i].text);
  };
  const turn = (i) => {
    const to = Math.max(0, Math.min(last, i));
    if (to === now) return;
    hush();
    setAt(to);
    if (onPage) onPage(to);
    if (auto) say(to);
  };
  const start = (i = now, whole = true) => {
    if (!can) return;
    if (whole) setFull(true);
    hush();
    setAt(i);
    setAuto(true);
    say(i);
  };
  const stop = () => {
    hush();
    setAuto(false);
  };
  const leave = () => setFull(false);

  // Read to me: when a page has been heard, take a breath and turn to the next.
  useEffect(() => {
    if (reading) {
      was.current = true;
      return;
    }
    if (!was.current) return;
    was.current = false;
    if (!auto) return;
    if (tts.failed || tts.heldAt != null || Date.now() - since.current < MIN_READ_MS) {
      setAuto(false); // no voice came out: say so, never race through the pages in silence
      setQuiet(true);
      return;
    }
    heard.current.add(now);
    if (onHeard && heard.current.size === pages.length) {
      heard.current = new Set();
      onHeard(); // every page was read to them: that is on the record without a tap
    }
    if (now >= last) {
      setAuto(false);
      return;
    }
    breath.current = setTimeout(() => {
      setAt(now + 1);
      if (onPage) onPage(now + 1);
      say(now + 1);
    }, BREATH_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reading, auto]);
  useEffect(() => () => breath.current && clearTimeout(breath.current), []);
  // The page being read is the page on the screen, and it starts at its top.
  useEffect(() => {
    const el = box.current && box.current.querySelector(scroll ? '.kz-rd-page.now' : '.kz-rd-text');
    if (!el) return;
    if (!scroll) el.scrollTop = 0;
    else if (auto && el.scrollIntoView) el.scrollIntoView({ block: 'start' });
  }, [now, scroll, auto]);
  useEffect(() => {
    if (!full || typeof document === 'undefined') return undefined;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = before;
    };
  }, [full]);
  const keys = (e) => {
    if (e.key === 'Escape' && full) leave();
    else if (scroll || e.target.closest('button, a, summary')) return;
    else if (e.key === 'ArrowRight') turn(now + 1);
    else if (e.key === 'ArrowLeft') turn(now - 1);
  };
  const swiped = (e) => {
    const from = touch.current;
    touch.current = null;
    const t = e.changedTouches && e.changedTouches[0];
    if (!from || !t || scroll) return;
    const dx = t.clientX - from.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(t.clientY - from.y)) turn(now + (dx < 0 ? 1 : -1));
  };
  const finish = () => {
    stop();
    leave();
    if (onFinish) onFinish();
  };
  const lit = reading ? tts.segmentIndex || 0 : -1;

  // HOW MUCH WAS REALLY MET (DR-2654): a page counts once it has been on the screen as long as its words take at the fastest pace we
  // credit (DR-1386), so tapping Next, Next, Next meets nothing.
  const met = useRef({ at: 0, ms: {} });
  const reach = useRef(null);
  reach.current = onReach;
  useEffect(() => {
    if (!onReach || typeof window === 'undefined') return undefined;
    const sizes = pages.map((p) => countWords(p.text));
    const total = sizes.reduce((a, b) => a + b, 0) || 1;
    met.current.at = Date.now();
    const look = () => {
      const t = Date.now();
      const passed = Math.min(t - met.current.at, 2000);
      met.current.at = t;
      if (document.visibilityState === 'hidden' || !box.current) return;
      const seen = scroll
        ? [...box.current.querySelectorAll('.kz-rd-page')].flatMap((el, i) => {
            const r = el.getBoundingClientRect();
            return r.bottom > 0 && r.top < window.innerHeight * 0.75 ? [i] : [];
          })
        : [now];
      for (const i of seen) met.current.ms[i] = (met.current.ms[i] || 0) + passed / seen.length;
      const words = sizes.reduce((n, w, i) => n + ((met.current.ms[i] || 0) >= (w / GRACE_WPM) * 60000 - 250 ? w : 0), 0);
      if (reach.current) reach.current(words / total);
    };
    const timer = window.setInterval(look, 1000);
    return () => window.clearInterval(timer);
  }, [pages.length, now, scroll, !onReach]); // eslint-disable-line react-hooks/exhaustive-deps

  // The words being heard stay on the screen when a page is longer than it.
  useEffect(() => {
    const el = lit > 0 && box.current && box.current.querySelector('.kz-sent.on');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
  }, [lit, now]);

  return (
    <div
      ref={box}
      className={`kz-rd${full ? ' kz-full' : ''}${scroll ? ' all' : ''}`}
      role="group"
      aria-label={`${title}. Read to me, or turn the pages.`}
      tabIndex={-1}
      onKeyDown={keys}
      onTouchStart={(e) => {
        const t = e.touches && e.touches[0];
        touch.current = t ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={swiped}
      data-testid="kids-reader"
      data-full={full ? 'true' : 'false'}
      data-page={now}
      data-auto={auto ? 'true' : 'false'}
    >
      <div className="kz-rd-bar ts-chrome-region" data-testid="kids-reader-bar" data-read-skip="true">
        <button
          type="button"
          className={auto ? `kz-act orange kz-readme ${KZ_FOCUS}` : `kz-act blue kz-readme ${KZ_FOCUS}`}
          disabled={!can}
          onClick={() => (!auto ? start(now >= last && !scroll ? 0 : now) : paused ? tts.resume() : tts.pause())}
          data-testid="adventure-read"
        >
          <KidsIcon name={auto ? 'speaker' : 'read'} /> {!auto ? 'Read to me' : paused ? 'Keep reading' : 'Pause'}
        </button>
        {auto && (
          <button type="button" className={`kz-act plain ${KZ_FOCUS}`} onClick={stop} data-testid="kids-stop">
            Stop
          </button>
        )}
        <TextSizePair />
        {can && (
          <span className="kz-pair" role="group" aria-label="How fast it reads">
            <button type="button" className={`kz-act plain ${KZ_FOCUS}`} onClick={() => tts.setRate((tts.rate || 1) - 0.1)} data-testid="kids-slower">
              Slower
            </button>
            <button type="button" className={`kz-act plain ${KZ_FOCUS}`} onClick={() => tts.setRate((tts.rate || 1) + 0.1)} data-testid="kids-faster">
              Faster
            </button>
          </span>
        )}
        <button type="button" className={`kz-act plain ${KZ_FOCUS}`} aria-pressed={full} onClick={() => setFull(!full)} data-testid="kids-full">
          {full ? '✕ Close' : '⛶ Full screen'}
        </button>
      </div>
      {!can && <p className="lc-notice">This device has no reading voice. A grown-up can read it with you.</p>}
      {quiet && (
        <p className="lc-notice" role="status" data-testid="kids-quiet">
          No sound came out, so the reading stopped. Turn the sound up and tap Read to me again.
        </p>
      )}
      <div className="kz-rd-book">
        <div className="kz-rd-art" data-look={now % 4}>
          {src && !noPicture ? <img src={src} alt="" loading="eager" onError={() => setNoPicture(true)} data-testid="kids-picture" /> : fallback}
        </div>
        <div className="kz-rd-text" ref={textRef} data-testid="adventure-plan" data-segments={pages.length} data-mode={scroll ? 'scroll' : 'steps'}>
          {(scroll ? pages : [pages[now]]).map((p, k) => {
            const i = scroll ? k : now;
            return (
              <Page key={i} page={p} count={i + 1} on={i === now ? lit : -1} active={i === now} canHear={can} onHear={scroll ? () => start(i, false) : null} />
            );
          })}
        </div>
      </div>
      {scroll && !reading && <ReadBar minutes={minutes} textRef={textRef} line={120} />}
      <div className="kz-rd-foot ts-chrome-region" data-read-skip="true">
        <div className="kz-rd-where">
          <span aria-live="polite" data-testid="kids-where">
            {scroll ? `${pages.length} parts` : `Page ${now + 1} of ${pages.length}`}
            {minutes ? ` · about ${minutes} minute${minutes === 1 ? '' : 's'}` : ''}
          </span>
          {!scroll && (
            <div className="kz-bar" aria-hidden="true">
              <i style={{ width: `${Math.round(((now + 1) / pages.length) * 100)}%` }} />
            </div>
          )}
        </div>
        <div className="kz-actions">
          {!scroll && (
            <button type="button" className={`kz-act plain ${KZ_FOCUS}`} onClick={() => turn(now - 1)} disabled={now === 0} data-testid="kids-back">
              ◀ Back
            </button>
          )}
          {scroll || now >= last ? (
            <button type="button" className={`kz-act green ${KZ_FOCUS}`} onClick={finish} data-testid="kids-finish">
              <KidsIcon name="star" /> I finished!
            </button>
          ) : (
            <button type="button" className={`kz-act green ${KZ_FOCUS}`} onClick={() => turn(now + 1)} data-testid="kids-next">
              Next ▶
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
