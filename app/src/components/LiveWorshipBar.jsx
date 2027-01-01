// =============================================================================
// LiveWorshipBar — the app-wide pinned LIVE service player (2026-07-05, Darrell).
// =============================================================================
// THE ASK (Darrell, with mockups): "I want the app to look like this during
// livestreams... not just down." Today the church's live service is embedded
// only inside Church → Worship, so the moment you navigate away it unmounts and
// the stream stops — and outside a service window that buried slot is where the
// "This video is unavailable" dead frame shows. Darrell's mockups pin the LIVE
// service to the TOP of the whole app, playing while he scrolls Church, Eternal
// Algorithms, every tab.
//
// WHAT THIS IS: a single, persistent live player mounted ONCE at the shell level
// (above the view switch), so switching tabs never unmounts the iframe — the
// broadcast keeps playing continuously. It is fixed to the top of the viewport,
// full-width, collapsible to a thin strip, and dismissible for the session.
//
// HONEST BY CONSTRUCTION (Reality-Trace P15 / DR-0076): the bar only appears
// INSIDE a real published service window (lib/church-live.js liveStatus — the
// same no-API-key gate the Church tab uses). It never paints a 24/7 video bar
// and never fabricates a "LIVE" state the client can't truthfully detect — the
// window IS the honest signal, drawn from the church's own real schedule. The
// same lib/resolve-church.js record feeds both this bar and the in-page player,
// so they embed the same channel gated by the same schedule (no drift).
//
// DE-DUP / AUDIO: the live embed autoplays MUTED (the only autoplay browsers
// allow), so navigating in never blasts sound; the viewer unmutes via the
// player's own controls. The Church tab's in-page player requires a click, so
// the two never auto-play sound over each other.
//
// LAYOUT: the bar is `fixed` at top; it publishes its height to the CSS var
// `--lwb-h` on <html>, which the shell root reads as padding-top and the sticky
// header reads as its sticky `top` — so the pinned nav sits just under the bar
// instead of behind it. When the bar is hidden the var is 0 and nothing shifts.
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { liveStatus, worshipPlayerSrc } from '../lib/church-live.js';
import { useChannelFeed, liveNowFrom } from '../lib/channel-watch.js';
import { resolveChurch } from '../lib/resolve-church.js';
import { useLivePlayerPrefs, setLiveBarCollapsed, setLiveBarMini, barFrameStyle, MINI_FRAME_STYLE, clampMiniOffset, readMiniOffset, saveMiniOffset } from '../lib/live-player-prefs.js';

const DISMISS_KEY = 'poe.liveWorshipBar.dismissedSession';

// The live broadcast embed with muted autoplay — the only autoplay browsers
// permit, so the pinned player shows the service playing immediately without
// hijacking audio. Returns null when no channel resolves (bar stays hidden).
// 2026-07-28 comprehensive-review fix: this bar was still on the ABANDONED
// /embed/live_stream?channel= endpoint (church-live.js documents it renders
// "unavailable" even while the channel IS live — the 2026-07-19 outage), so it
// broke exactly when it appeared. It now rides worshipPlayerSrc, the same
// proven uploads-playlist embed the Church tab plays.
export function livePlayerSrc(channelId, videoId) {
  const base = worshipPlayerSrc(channelId, videoId);
  if (!base) return null;
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}autoplay=1&mute=1&playsinline=1&rel=0`;
}

// The display name for the church, matching the Church tab's own rule (The Love
// Corner nickname collapses to the friendly short form).
function churchDisplayName(c) {
  if (c.nickname && /love corner/i.test(c.nickname)) return 'The Love Corner';
  return c.name || 'Church';
}

// READING ON A PHONE (2026-09-30, the 360px lesson chrome budget). Inside a
// service window the bar opened with its 16:9 video over the top of every page:
// measured on lesson 1 at 360x900 during the Wednesday evening Bible study, the
// bar alone was 289px and the chrome covered 686px of the 900px screen, the
// lesson words squeezed into what was left. While a lesson is open on a phone
// the bar now starts with the video folded to its one-line strip (LIVE, the
// church, the ▸ that brings the video back). The viewer's own choice, either
// way, is honoured for the session (live-player-prefs.js); nothing changes on
// wider screens or anywhere but an open lesson.
const PHONE_QUERY = '(max-width: 639.98px)';
function readingOnPhoneNow() {
  try {
    return document.documentElement.getAttribute('data-lesson-space') === 'open'
      && window.matchMedia(PHONE_QUERY).matches;
  } catch (_) { return false; }
}
function useReadingOnPhone() {
  const [on, setOn] = useState(readingOnPhoneNow);
  useEffect(() => {
    const update = () => setOn(readingOnPhoneNow());
    let mo = null;
    let mq = null;
    try {
      mo = new MutationObserver(update);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lesson-space'] });
    } catch (_) { mo = null; }
    try { mq = window.matchMedia(PHONE_QUERY); mq.addEventListener('change', update); } catch (_) { mq = null; }
    update();
    return () => {
      if (mo) mo.disconnect();
      try { if (mq) mq.removeEventListener('change', update); } catch (_) { /* ignore */ }
    };
  }, []);
  return on;
}

export function LiveWorshipBar({ church, view, churchView, onOpenChurch, now }) {
  // The viewer's remembered choices (lib/live-player-prefs.js): the scale they
  // chose on the Church home player is honoured HERE, on the automatic first
  // open, before any tap (Darrell 2026-09-09); show/hide video holds for the
  // session so a remount never flips it back.
  const { scale, barCollapsed: collapsed, barMini: mini } = useLivePlayerPrefs();
  // `collapsed` is the viewer's choice (null = none yet); `hideVideo` is what
  // the bar does: the choice when there is one, else folded while reading on a phone.
  const readingOnPhone = useReadingOnPhone();
  const hideVideo = collapsed == null ? readingOnPhone : collapsed;
  const setCollapsed = (next) => setLiveBarCollapsed(typeof next === 'function' ? next(hideVideo) : next);
  const [dismissed, setDismissed] = useState(() => {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (_) { return false; }
  });
  // A slow clock so the bar appears/disappears as service windows open and close
  // without a manual refresh. This is a UI tick that only re-reads a pure
  // time-window function — not the timer-driven automation the three-brakes rule
  // governs (it spawns no work and no compute).
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (now) return undefined; // tests inject a fixed clock; don't tick over it
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, [now]);

  const barRef = useRef(null);

  // THE SMALL PLAYER MOVES, AND CLOSES FROM ITSELF (Darrell 2026-11-26). The video
  // itself swallows touches (it is YouTube's frame), so a slim grip along its top
  // carries the drag, plus Wide and Close. Pointer events: one path for finger and mouse.
  const [miniOffset, setMiniOffset] = useState(readMiniOffset);
  const miniRef = useRef(null);
  const drag = useRef(null);
  const onGripDown = (e) => {
    if (e.target && e.target.closest && e.target.closest('button')) return; // the grip's buttons stay buttons
    const el = miniRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    // The frame's rect at its default corner = its current rect minus the offset it wears.
    drag.current = { x: e.clientX, y: e.clientY, start: miniOffset, base: { left: r.left - miniOffset.dx, top: r.top - miniOffset.dy, width: r.width, height: r.height } };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* capture is a nicety */ }
  };
  const onGripMove = (e) => {
    const d = drag.current;
    if (!d) return;
    e.preventDefault();
    setMiniOffset(clampMiniOffset({ dx: d.start.dx + (e.clientX - d.x), dy: d.start.dy + (e.clientY - d.y) }, d.base, window.innerWidth, window.innerHeight));
  };
  const onGripUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setMiniOffset((o) => { saveMiniOffset(o); return o; });
  };

  const c = resolveChurch(church);
  const channelId = (c.youtubeChannelId || '').trim();
  const onlineServices = (c.services || []).filter((s) => s && s.online !== false);
  const evalNow = now || new Date();
  // `tick` is read only to re-evaluate the window on the interval above.
  void tick;
  // YouTube's own word when it could be asked: the bar is up exactly while the
  // church is live, whatever the day, and gone within half a minute of the end
  // (DR-2637). When it could not, the published service times decide.
  const onAir = liveNowFrom(useChannelFeed(channelId));
  const isLive = onAir.known ? !!onAir.video : liveStatus(onlineServices, evalNow).live;
  const src = livePlayerSrc(channelId, onAir.video && onAir.video.videoId);
  const channelUrl =
    c.media?.youtube || (channelId ? `https://www.youtube.com/channel/${channelId}` : null);

  // Honest gate: show ONLY with a resolvable live source, inside a real service
  // window, and not dismissed for this session.
  const visible = !!src && isLive && !dismissed;

  // Publish the bar's height to `--lwb-h` so the shell offsets the sticky header
  // and pads content beneath the fixed bar. Reset to 0 whenever it is not shown.
  const publishHeight = useCallback(() => {
    if (typeof document === 'undefined') return;
    // THE HEIGHT THE EYE SEES, NOT THE LAYOUT HEIGHT (Darrell 2026-11-26, a line of lesson text
    // showing between this bar and the header). The bar is a chrome region, so at a larger text
    // size it is drawn at --ts-chrome-scale (zoom). MEASURED in Chromium 158 at zoom 0.8333:
    // offsetHeight 60, drawn height 49.98. Publishing 60 pinned the header 10px below the bar's
    // real bottom edge, and the page scrolled through that strip. Floor, so the header tucks
    // under the bar by a fraction of a pixel instead of leaving a hairline.
    let h = 0;
    if (visible && barRef.current) {
      const drawn = barRef.current.getBoundingClientRect ? barRef.current.getBoundingClientRect().height : 0;
      h = drawn > 0 ? Math.floor(drawn) : barRef.current.offsetHeight;
    }
    document.documentElement.style.setProperty('--lwb-h', `${h}px`);
    // The bar names the church at the top while it is open; index.css folds the
    // public welcome line away beneath it on a phone.
    if (visible) document.documentElement.setAttribute('data-live-bar', 'open');
    else document.documentElement.removeAttribute('data-live-bar');
  }, [visible]);

  useEffect(() => {
    publishHeight();
    if (!visible) return undefined;
    let ro;
    if (typeof ResizeObserver !== 'undefined' && barRef.current) {
      ro = new ResizeObserver(() => publishHeight());
      ro.observe(barRef.current);
    }
    window.addEventListener('resize', publishHeight);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', publishHeight);
    };
  }, [visible, hideVideo, publishHeight]);

  // On unmount, never leave a stale offset behind.
  useEffect(() => () => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--lwb-h', '0px');
      document.documentElement.removeAttribute('data-live-bar');
    }
  }, []);

  if (!visible) return null;

  const name = churchDisplayName(c);
  const onChurchWorship = view === 'church' && (churchView === 'home' || !churchView);

  // The size is the shared MINI_FRAME_STYLE; the drag only moves it (a translate, never a size).
  const miniStyle = { ...MINI_FRAME_STYLE, transform: `translate(${miniOffset.dx}px, ${miniOffset.dy}px)` };

  const dismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (_) { /* ignore */ }
  };

  return (
    <div
      ref={barRef}
      role="region"
      aria-label={`Live worship — ${name}`}
      className="ts-chrome-region fixed top-0 left-0 right-0 z-40 bg-[#1A1815] text-white shadow-lg print:hidden"
    >
      {/* Control strip — always visible; carries the honest LIVE label + actions. */}
      <div className="flex items-center gap-2 px-3 sm:px-4 py-0.5 sm:py-2">
        <span className="inline-flex items-center gap-1.5 text-[0.625rem] sm:text-xs uppercase tracking-[0.2em] font-semibold text-white shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#E86A4A] animate-pulse" aria-hidden="true" />
          Live service
        </span>
        <span className="text-[0.625rem] sm:text-xs text-white/70 truncate min-w-0" style={{ fontFamily: '"Fraunces", serif' }}>
          {name}
        </span>
        <div className="ml-auto flex items-center gap-1 shrink-0">
          {!onChurchWorship && onOpenChurch && (
            <button
              type="button"
              onClick={onOpenChurch}
              className="text-[0.625rem] sm:text-xs uppercase tracking-wider px-2.5 py-1.5 border border-white/40 text-white hover:bg-white hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-white"
            >
              Open Church
            </button>
          )}
          {!hideVideo && (
            <button
              type="button"
              onClick={() => setLiveBarMini(!mini)}
              aria-pressed={mini}
              aria-label={mini ? 'Show the live service across the top' : 'Shrink the live service to a small floating player'}
              title={mini ? 'Wide video' : 'Small floating video'}
              data-testid="live-bar-mini"
              className="text-[0.625rem] sm:text-xs uppercase tracking-wider px-2.5 py-1.5 border border-white/40 text-white hover:bg-white hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-white min-h-[36px]"
            >
              {mini ? 'Wide' : 'Small'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!hideVideo}
            aria-label={hideVideo ? 'Expand the live service player' : 'Collapse the live service player'}
            title={hideVideo ? 'Show video' : 'Hide video'}
            className="text-sm px-2.5 py-1.5 border border-white/40 text-white hover:bg-white hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-white min-w-[36px]"
          >
            {hideVideo ? '▸' : '▾'}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close the live service player for now"
            title="Close for now"
            className="text-sm px-2.5 py-1.5 border border-white/40 text-white hover:bg-white hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-white min-w-[36px]"
          >
            ×
          </button>
        </div>
      </div>

      {/* The live broadcast — centered 16:9, height-capped so it pins to the top
          without eating the screen. Kept mounted while collapsed (display:none)
          so collapsing never interrupts playback. */}
      {/* SMALL BY DEFAULT (Darrell 2026-11-25): the same frame floats in the bottom corner so the
          app stays usable under it; "Wide" puts it back across the top. Only the wrapper's style
          changes, so the iframe is never remounted and the broadcast never restarts. */}
      <div className={`${mini ? '' : 'bg-black flex justify-center'} ${hideVideo ? 'hidden' : ''}`} data-live-mini={mini ? '1' : '0'}>
        <div ref={miniRef} className={mini ? 'lwb-frame' : 'relative lwb-frame'} data-live-scale={scale} data-testid="live-frame" style={mini ? miniStyle : barFrameStyle(scale)}>
          {mini && (
            <div
              className="lwb-grip"
              data-testid="live-mini-grip"
              onPointerDown={onGripDown}
              onPointerMove={onGripMove}
              onPointerUp={onGripUp}
              onPointerCancel={onGripUp}
              title="Drag to move the video"
              style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2, display: 'flex', alignItems: 'center', gap: 4, padding: '2px 4px', minHeight: 36, background: 'linear-gradient(rgba(0,0,0,.78), rgba(0,0,0,.35))', touchAction: 'none', cursor: 'grab' }}
            >
              <span aria-hidden="true" style={{ color: '#fff', fontSize: '0.875rem', letterSpacing: 1, padding: '0 6px', flex: 1, userSelect: 'none' }}>⠿ Move</span>
              <button type="button" onClick={() => setLiveBarMini(false)} aria-label="Show the live service across the top" data-testid="live-mini-wide" className="text-[0.625rem] uppercase tracking-wider px-2 border border-white/50 text-white bg-black/40 focus:outline focus:outline-2 focus:outline-white" style={{ minHeight: 32 }}>
                Wide
              </button>
              <button type="button" onClick={dismiss} aria-label="Close the live service player for now" data-testid="live-mini-close" className="text-base px-2 border border-white/50 text-white bg-black/40 focus:outline focus:outline-2 focus:outline-white" style={{ minHeight: 32, minWidth: 32 }}>
                ×
              </button>
            </div>
          )}
          <iframe
            src={src}
            title={`${name} — live worship service`}
            className="absolute inset-0 w-full h-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>

      {/* Watch-out link — an escape hatch to the church's own channel. */}
      {channelUrl && !hideVideo && !mini && (
        <div className="px-3 sm:px-4 py-1.5 text-right">
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[0.625rem] sm:text-xs uppercase tracking-wider text-white/70 underline hover:text-white focus:outline focus:outline-2 focus:outline-white"
          >
            Watch on YouTube
          </a>
        </div>
      )}
    </div>
  );
}

export default LiveWorshipBar;
