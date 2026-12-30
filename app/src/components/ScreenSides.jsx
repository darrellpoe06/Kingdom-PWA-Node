// The left side of the screen goes back and the rest goes on (DR-2540).
//
// Darrell 2026-12-30: "on a wide phone, on a tablet, or even on a thin phone, you can easily click on the left side and the right side".
// The arrows sit in the margin and are only a sign: the whole side is what is tapped, so the words are never covered.
import React, { useEffect, useRef, useState } from 'react';

/** Back for a tap on the left third, on for the rest, which is what a tap there already did. */
export const sideTapped = (e) => {
  const at = e.currentTarget.getBoundingClientRect();
  return at.width > 0 && e.clientX - at.left < at.width / 3 ? -1 : 1;
};
const SIDE = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  pointerEvents: 'none',
  fontSize: 'clamp(26px, 3vw, 48px)',
  lineHeight: 1,
  color: '#CFC9BD',
  opacity: 0.75,
};

export default function ScreenSides() {
  return (
    <>
      <span aria-hidden="true" style={{ ...SIDE, left: 6 }}>
        ‹
      </span>
      <span aria-hidden="true" style={{ ...SIDE, right: 6 }}>
        ›
      </span>
    </>
  );
}

/**
 * Nothing on the screen but the words (DR-2541). Darrell 2026-12-30: "just have a next button and the previous button at the bottom and
 * not show so much stuff", on a computer whose screen the wall may be copying. The three buttons go away after a few seconds of
 * nobody touching anything and come back at a touch; the sides, the arrow keys and a clicker work the whole time.
 */
export function CleanControls({ onStep, onShow, onSize = null, size = '', quiet = 3500 }) {
  const [awake, setAwake] = useState(true);
  const show = useRef(onShow);
  show.current = onShow;
  const resize = useRef(onSize);
  resize.current = onSize;
  useEffect(() => {
    let id;
    const wake = () => {
      setAwake(true);
      clearTimeout(id);
      id = setTimeout(() => setAwake(false), quiet);
    };
    const keys = (e) => {
      if (e.key === 'Escape') show.current();
      else if (e.key === '+' || e.key === '=') resize.current?.(1);
      else if (e.key === '-') resize.current?.(-1);
      else return;
      wake();
    };
    const left = () => !document.fullscreenElement && show.current(); // Esc in full screen is the browser's own, and is not told to the page
    wake();
    for (const e of ['pointermove', 'pointerdown', 'focusin']) window.addEventListener(e, wake);
    window.addEventListener('keydown', keys);
    document.addEventListener('fullscreenchange', left);
    document.documentElement.setAttribute('data-stage', 'clean'); // the app's own bottom bar steps aside (index.css)
    return () => {
      clearTimeout(id);
      for (const e of ['pointermove', 'pointerdown', 'focusin']) window.removeEventListener(e, wake);
      window.removeEventListener('keydown', keys);
      document.removeEventListener('fullscreenchange', left);
      document.documentElement.removeAttribute('data-stage');
    };
  }, [quiet]);
  const look = {
    background: 'rgba(14,12,10,0.8)',
    color: '#FAF8F4',
    border: '1px solid #6B645A',
    minHeight: 52,
    padding: '8px 10px',
    fontSize: '1rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  };
  return (
    <div
      data-testid="clean-controls"
      style={{
        position: 'absolute',
        inset: 'auto 0 0 0',
        padding: 'max(10px, env(safe-area-inset-bottom)) 8px',
        display: 'flex',
        justifyContent: 'space-between',
        gap: 6,
        opacity: awake ? 1 : 0,
        pointerEvents: awake ? 'auto' : 'none',
        transition: 'opacity 400ms',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" style={{ ...look, flex: '1 1 0', maxWidth: 180 }} onClick={() => onStep(-1)}>
        ← Back
      </button>
      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        {onSize && (
          <button type="button" style={look} aria-label="Smaller words" onClick={() => onSize(-1)}>
            A−
          </button>
        )}
        <button type="button" style={look} onClick={onShow}>
          Controls
        </button>
        {onSize && (
          <button type="button" style={look} aria-label="Bigger words" onClick={() => onSize(1)}>
            A+
          </button>
        )}
      </span>
      <button type="button" style={{ ...look, flex: '1 1 0', maxWidth: 180 }} onClick={() => onStep(1)}>
        Next →
      </button>
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {size}
      </span>
    </div>
  );
}

/** Ask for the whole screen. Where a browser has none to give (an iPhone), the clean look stands by itself. */
export const wholeScreen = () => {
  try {
    const p = document.documentElement.requestFullscreen?.();
    p?.catch?.(() => {});
  } catch {
    /* the clean look stands by itself */
  }
};
export const leaveWholeScreen = () => {
  if (document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => {});
};
