// One viewer for a flyer or a photo, on a phone, a laptop, a TV or the church wall (DR-2525, DR-2527). The person at the screen
// chooses how the picture meets it, with or without the whole screen, and the controls leave when the mouse is still.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScreenAwake } from '../lib/screen-awake.js';
import { useTextSize } from '../lib/text-size.js';
import { ZOOM_STEPS, zoomIndexForTextSize } from '../lib/picture-zoom.js';
import { ZoomControls } from './PictureZoom.jsx';

const HIDE_MS = 2500;
/** How a picture meets a screen of another shape. */
export const WALL_FITS = Object.freeze([
  { key: 'scroll', name: 'Wide, scroll', note: 'As wide as the screen, or any size you set. Scroll to the rest, or leave it where you like it' },
  { key: 'soft', name: 'Whole, soft sides', note: 'All of it, with its own colors at the sides' },
  { key: 'black', name: 'Whole, black sides', note: 'All of it, with black at the sides' },
  { key: 'fill', name: 'Fill, no sides', note: 'Edge to edge. Slide it to choose what shows' },
  { key: 'move', name: 'Fill and move', note: 'Edge to edge, slowly moving so all of it is seen' },
  { key: 'stretch', name: 'Stretch', note: 'All of it, edge to edge, pulled to the shape of the screen' },
]);
// Below the width of the screen as well as above it.
const SIZES = [0.3, 0.4, 0.5, 0.6, 0.7, 0.85, ...ZOOM_STEPS];
const AT_WIDTH = SIZES.indexOf(1);

const within = (n) => Math.max(0, Math.min(100, n));
const inFull = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const hasMouse = () => {
  try {
    return window.matchMedia('(hover: hover)').matches;
  } catch {
    return false;
  }
};
const keptFit = (at, otherwise) => {
  try {
    const k = window.localStorage.getItem(at);
    return WALL_FITS.some((f) => f.key === k) ? k : otherwise;
  } catch {
    return otherwise;
  }
};

/** `startFull`: opened to take the whole screen, so leaving it closes the picture. Otherwise it opens in the window as it always has. */
export function PictureViewer({ src, alt = 'Picture', onClose, startFull = false, closeRef = null, testid, ...named }) {
  const box = useRef(null);
  const drag = useRef(null);
  const timer = useRef(null);
  const [size] = useTextSize();
  const kept = startFull ? 'wall-picture-fit' : 'window-picture-fit';
  const [fit, setFit] = useState(() => keptFit(kept, startFull ? 'soft' : 'scroll'));
  const [full, setFull] = useState(startFull);
  const [step, setStep] = useState(() => AT_WIDTH + zoomIndexForTextSize(size));
  const [at, setAt] = useState(0); // how far along the picture the screen is, where the picture is larger than the screen
  const [shown, setShown] = useState(true);
  const leaves = full || hasMouse(); // a finger has no mouse to bring them back, so in a phone's window they stay
  useScreenAwake(full, 'wall-picture');

  const wake = useCallback(() => {
    setShown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), HIDE_MS);
  }, []);
  useEffect(() => {
    wake();
    return () => clearTimeout(timer.current);
  }, [wake, full]);

  const choose = (k) => {
    setFit(k);
    try {
      window.localStorage.setItem(kept, k);
    } catch {
      /* only this time, then */
    }
  };
  // The browser's own bar goes too where it lets it. An iPhone does not, and the picture still covers the page.
  const ask = useCallback(() => {
    const el = box.current;
    try {
      const p = (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* the picture still covers the page */
    }
  }, []);
  const leave = useCallback(() => {
    try {
      if (inFull() === box.current) (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {});
    } catch {
      /* already out */
    }
  }, []);
  useEffect(() => {
    const el = box.current;
    let was = false;
    const changed = () => {
      if (inFull() === el) was = true;
      else if (was) {
        was = false;
        if (startFull) onClose();
        else setFull(false);
      }
    };
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('webkitfullscreenchange', changed);
    if (startFull) {
      ask();
      el.focus();
    }
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('webkitfullscreenchange', changed);
      if (inFull() === el) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleFull = () => {
    if (full) {
      leave();
      if (startFull) onClose();
      else setFull(false);
    } else {
      setFull(true);
      ask();
    }
  };
  // Escape closes this and leaves whatever is under it open.
  useEffect(() => {
    const key = (e) => {
      const n = Number(e.key);
      if (e.key === 'Escape') {
        if (full && !startFull) toggleFull();
        else onClose();
      } else if (n >= 1 && n <= WALL_FITS.length) choose(WALL_FITS[n - 1].key);
      else if (fit === 'fill' && e.target?.type !== 'range' && /^Arrow(Up|Left)$/.test(e.key)) setAt((v) => within(v - 5));
      else if (fit === 'fill' && e.target?.type !== 'range' && /^Arrow(Down|Right)$/.test(e.key)) setAt((v) => within(v + 5));
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  });

  const zoom = SIZES[step];
  const label = `${Math.round(zoom * 100)}%`;
  const z = {
    zoom,
    label,
    atMin: step <= 0,
    atMax: step >= SIZES.length - 1,
    smaller: () => setStep((i) => Math.max(0, i - 1)),
    larger: () => setStep((i) => Math.min(SIZES.length - 1, i + 1)),
  };
  const down = (e) => {
    wake();
    const img = box.current.querySelector('.wall-pic-whole');
    if (fit !== 'fill' || e.target !== img || !img.naturalWidth) return;
    const { clientWidth: w, clientHeight: h } = img;
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const tall = img.naturalHeight * k - h >= img.naturalWidth * k - w;
    const spare = tall ? img.naturalHeight * k - h : img.naturalWidth * k - w;
    if (spare > 1) drag.current = { x: e.clientX, y: e.clientY, at, tall, spare };
  };
  const move = (e) => {
    wake();
    const d = drag.current;
    if (d) setAt(within(d.at - ((d.tall ? e.clientY - d.y : e.clientX - d.x) / d.spare) * 100));
  };
  const drop = () => {
    drag.current = null;
  };
  return (
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={full ? named['full-aria-label'] : alt}
      tabIndex={-1}
      className={`wall-pic ${leaves ? 'wall-pic-over' : 'wall-pic-docked'} ${leaves && !shown ? 'wall-pic-still' : ''}`}
      data-testid={testid}
      data-fit={fit}
      data-full={full}
      onPointerMove={move}
      onPointerDown={down}
      onPointerUp={drop}
      onPointerCancel={drop}
      onWheel={wake}
      onKeyDown={wake}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="wall-pic-top" onFocus={wake}>
        {fit === 'scroll' && <ZoomControls z={z} tone="dark" />}
        <button type="button" className="wall-pic-btn focus:outline focus:outline-2 focus:outline-[#CFA63C]" aria-pressed={full} onClick={toggleFull} data-testid={startFull ? 'wall-picture-full' : 'picture-full-screen'}>
          {full ? 'Leave full screen' : 'Full screen'}
        </button>
        <button ref={closeRef} type="button" className="wall-pic-btn wall-pic-close focus:outline focus:outline-2 focus:outline-[#CFA63C]" onClick={onClose} data-testid={named['close-testid']}>
          Close ×
        </button>
      </div>
      <div className="wall-pic-stage">
        {fit === 'scroll' ? (
          <div className="wall-pic-scroll focus:outline focus:outline-2 focus:outline-[#CFA63C]" data-testid={named['scroll-testid']} tabIndex={0} role="group" aria-label={`${alt}, at ${label}. Scroll to see all of it.`}>
            <img src={src} alt={alt} draggable={false} style={{ width: label }} data-testid={named['img-testid']} />
          </div>
        ) : (
          <>
            {fit === 'soft' && <img src={src} alt="" aria-hidden="true" className="wall-pic-sides" />}
            <img
              src={src}
              alt={alt}
              draggable={false}
              className="wall-pic-whole"
              style={fit === 'fill' ? { objectPosition: `${at}% ${at}%` } : undefined}
              onLoad={(e) => setAt(e.target.naturalWidth / e.target.naturalHeight > window.innerWidth / window.innerHeight ? 50 : 0)}
              data-testid={named['img-testid']}
            />
          </>
        )}
      </div>
      <div className="wall-pic-bar" role="group" aria-label="How the picture fits the screen" data-testid="wall-picture-fits" onFocus={wake}>
        {WALL_FITS.map((f) => (
          <button key={f.key} type="button" title={f.note} aria-pressed={fit === f.key} className="wall-pic-fit focus:outline focus:outline-2 focus:outline-[#CFA63C]" onClick={() => choose(f.key)}>
            {f.name}
          </button>
        ))}
        {fit === 'fill' && (
          <label className="wall-pic-slide">
            Slide
            <input type="range" min="0" max="100" value={Math.round(at)} onChange={(e) => setAt(Number(e.target.value))} aria-label="Slide the picture" />
          </label>
        )}
      </div>
    </div>
  );
}

/** Straight to the whole screen, over everything else on the page. */
export const WallPicture = ({ alt = 'Picture', ...props }) =>
  createPortal(
    <PictureViewer
      {...props}
      alt={alt}
      startFull
      testid="wall-picture"
      close-testid="wall-picture-close"
      scroll-testid="wall-picture-scroll"
      img-testid="wall-picture-img"
      full-aria-label={`${alt}, full screen`}
    />,
    document.body
  );

/** The button every other picture viewer carries, and the wall it opens. */
export default function FullScreenPicture({ src, alt, className = '' }) {
  const [on, setOn] = useState(false);
  const back = useRef(null);
  if (!src) return null;
  return (
    <>
      <button
        ref={back}
        type="button"
        className={`focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#CFA63C] ${className}`}
        onClick={(e) => {
          e.stopPropagation();
          setOn(true);
        }}
        aria-label={`${alt || 'Picture'}: full screen`}
        data-testid="picture-full-screen"
      >
        Full screen
      </button>
      {on && (
        <WallPicture
          src={src}
          alt={alt}
          onClose={() => {
            setOn(false);
            back.current?.focus();
          }}
        />
      )}
    </>
  );
}
