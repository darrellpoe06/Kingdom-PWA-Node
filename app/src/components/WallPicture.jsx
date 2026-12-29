// A flyer or a photo on the wall, a TV or a projector: the whole picture, as large as the screen allows, and nothing else on it
// (DR-2525). Where the picture is another shape than the screen, the same picture, blurred, fills the sides.
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScreenAwake } from '../lib/screen-awake.js';

const HIDE_MS = 2500;
const inFull = () => document.fullscreenElement || document.webkitFullscreenElement || null;

export function WallPicture({ src, alt = 'Picture', onClose }) {
  const box = useRef(null);
  const [shown, setShown] = useState(true);
  useScreenAwake(true, 'wall-picture');
  // The browser's own bar goes too where it lets it. An iPhone does not, and the picture still covers the page.
  useEffect(() => {
    const el = box.current;
    let was = false;
    const changed = () => {
      if (inFull() === el) was = true;
      else if (was) onClose();
    };
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('webkitfullscreenchange', changed);
    try {
      const p = (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* the picture still covers the page */
    }
    el.focus();
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('webkitfullscreenchange', changed);
      try {
        if (inFull() === el) (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {});
      } catch {
        /* already out */
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Escape closes the wall and leaves the viewer under it open.
  useEffect(() => {
    const key = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [onClose]);
  useEffect(() => {
    if (!shown) return undefined;
    const t = setTimeout(() => setShown(false), HIDE_MS);
    return () => clearTimeout(t);
  }, [shown]);
  const wake = () => setShown(true);
  return createPortal(
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={`${alt}, full screen`}
      tabIndex={-1}
      className={`wall-pic ${shown ? '' : 'wall-pic-still'}`}
      data-testid="wall-picture"
      onPointerMove={wake}
      onPointerDown={wake}
      onKeyDown={wake}
      onClick={(e) => e.stopPropagation()}
    >
      <img src={src} alt="" aria-hidden="true" className="wall-pic-sides" />
      <img src={src} alt={alt} className="wall-pic-whole" data-testid="wall-picture-img" />
      <button
        type="button"
        className="wall-pic-close focus:outline focus:outline-2 focus:outline-white"
        onClick={onClose}
        onFocus={wake}
        data-testid="wall-picture-close"
      >
        Close ×
      </button>
    </div>,
    document.body
  );
}

/** The button every picture viewer carries, and the wall it opens. */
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
