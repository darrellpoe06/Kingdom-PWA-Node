// =============================================================================
// VideoSkip — the fast-forward a television actually has hands for
// =============================================================================
// Darrell 2026-09-20: "Need a way to fast forward videos.... can't"
//
// YouTube's own scrub bar is inside the iframe, so on a TV it is a four-pixel
// line you are meant to hit by pushing a cursor with a D-pad. These are real
// buttons in our DOM instead — big, focusable, walked by the remote navigation
// and outlined by the focus ring.
//
// It takes a ref to the iframe rather than rendering one, so the SAME control
// serves the docked player and the popped-out one without either of them
// re-mounting the frame and restarting the video.
import React, { useEffect, useRef, useState } from 'react';
import {
  playerOrigin, isYouTubeEmbed, listenCommand, command, readPlayerInfo, nextSeek, SKIPS,
} from '../lib/youtube-embed-control.js';

/** How long a player that has loaded is given to answer. */
export const ANSWER_MS = 10000;

export default function VideoSkip({ frameRef, src, className = '' }) {
  const from = playerOrigin(src); // the two YouTube addresses answer from their own
  const timeRef = useRef(0);
  const durationRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [dead, setDead] = useState(false); // the frame came, and no player answered in it

  useEffect(() => {
    if (!isYouTubeEmbed(src)) return undefined;
    const onMessage = (e) => {
      if (e.origin !== from) return; // never trust a message from anywhere else
      const info = readPlayerInfo(e.data);
      if (!info) return;
      if (typeof info.currentTime === 'number') timeRef.current = info.currentTime;
      if (typeof info.duration === 'number') durationRef.current = info.duration;
      if (!ready) setReady(true);
    };
    window.addEventListener('message', onMessage);
    // Ask the embed to start reporting. It may not be loaded yet, so ask again
    // briefly — a single shot at mount races the iframe and usually loses.
    const ask = () => {
      const w = frameRef && frameRef.current && frameRef.current.contentWindow;
      if (w) { try { w.postMessage(listenCommand(), from); } catch (_) { /* ignore */ } }
    };
    ask();
    const t = setInterval(ask, 1000);
    const stop = setTimeout(() => clearInterval(t), 8000);
    return () => { window.removeEventListener('message', onMessage); clearInterval(t); clearTimeout(stop); };
  }, [src, from, frameRef, ready]);

  // A video that did not load is asked for again by itself once, then by a button. Never a gray box with nothing to do (DR-2646).
  useEffect(() => {
    const frame = frameRef && frameRef.current;
    if (!isYouTubeEmbed(src) || !frame || !/enablejsapi=1/.test(frame.src)) return undefined; // one that was never asked to answer is not judged
    let heard = false;
    let again = false;
    let timers = [];
    const ask = () => {
      try { frame.contentWindow?.postMessage(listenCommand(), from); } catch (_) { /* ignore */ }
    };
    const onMessage = (e) => {
      if (e.origin !== from || e.source !== frame.contentWindow) return;
      heard = true;
      setDead(false);
    };
    const onLoad = () => {
      timers.forEach(clearTimeout);
      heard = false;
      timers = [0, 1000, 2500, 5000, 7500].map((ms) => setTimeout(() => !heard && ask(), ms));
      timers.push(setTimeout(() => {
        if (heard) return;
        if (again) { setDead(true); return; }
        again = true;
        frame.src = src0;
      }, ANSWER_MS));
    };
    const src0 = frame.src;
    setDead(false);
    window.addEventListener('message', onMessage);
    frame.addEventListener('load', onLoad);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('message', onMessage);
      frame.removeEventListener('load', onLoad);
    };
  }, [src, from, frameRef]);
  const tryAgain = () => {
    const frame = frameRef && frameRef.current;
    if (frame) frame.src = frame.src; // eslint-disable-line no-self-assign
    setDead(false);
  };

  if (!isYouTubeEmbed(src)) return null;

  const skip = (delta) => {
    const w = frameRef && frameRef.current && frameRef.current.contentWindow;
    if (!w) return;
    const to = nextSeek(timeRef.current, delta, durationRef.current);
    try {
      w.postMessage(command('seekTo', [to, true]), from);
      w.postMessage(command('playVideo'), from);
    } catch (_) { /* a refused postMessage is a dead button, never a crash */ }
    timeRef.current = to;
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 mt-2 ${className}`} data-testid="video-skip">
      {dead && (
        <p role="status" className="w-full flex flex-wrap items-center gap-2 p-2 text-base bg-white text-[#1A1815]">
          YouTube did not send this video.
          <button
            type="button"
            onClick={tryAgain}
            className="px-4 min-h-[44px] bg-[#1A1815] text-white font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            Try again
          </button>
        </p>
      )}
      {SKIPS.map((s) => (
        <button
          key={s.delta}
          type="button"
          onClick={() => skip(s.delta)}
          aria-label={`Skip ${s.label}`}
          className="px-3 py-2 min-h-[44px] min-w-[72px] border-2 border-[#CFC9BD] text-[#1A1815] bg-white font-semibold text-sm hover:border-[#B85838] hover:text-[#B85838] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
        >
          {s.glyph}
        </button>
      ))}
    </div>
  );
}
