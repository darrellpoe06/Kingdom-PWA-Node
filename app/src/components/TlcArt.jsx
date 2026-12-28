// =============================================================================
// TlcArt — the TLC door's own art: the mark, the hydrangea, the room (DR-2463)
// =============================================================================
// Drawn with currentColor and the theme's hooks, so the blue is the palette's
// own accent and the gold is its champagne (a stroke or a fill, never text).
// Every piece is decoration: aria-hidden, never the only carrier of meaning.
// =============================================================================
import React from 'react';

const BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';

/** The hero's two pictures, cut from the practice's approved reference: the
 *  hydrangeas in their vase (left) and the cream sofa by the window (right). */
export const TLC_HERO_LEFT = `${BASE}tlc-hero-hydrangea.webp`;
export const TLC_HERO_RIGHT = `${BASE}tlc-hero-sofa.webp`;

/** The mark: a champagne heart, open at the top, with blue leaves rising in it. */
export function TlcMark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={`text-[#B85838] ${className}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <svg x="0" y="0" width="64" height="64" viewBox="0 0 64 64" className="tlc-champagne text-[#5A5751]" stroke="currentColor" strokeWidth="3.4" fill="none">
        <path d="M38 14c3-3.500 6.500-5 10-5 6.500 0 11 5 11 11.500C59 32 49 42 31 56 15 44 5 33.500 5 22 5 15 10 9.500 16.500 9.500c5 0 9 3 11.500 7.500" />
      </svg>
      <path d="M31 50C31 40 33 30 40 20" stroke="currentColor" strokeWidth="2" />
      <path d="M40 20c8 2 9 10 3 16-6-3-7-10-3-16z" fill="currentColor" />
      <path d="M33 32c-8-1-11-7-9-13 7 1 11 6 9 13z" fill="currentColor" fillOpacity="0.75" />
      <path d="M32 42c6-5 13-4 16 1-5 4-12 4-16-1z" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
}

// One hydrangea head: florets laid on a dome, each four petals.
const FLORETS = [
  [50, 22, 9],
  [34, 28, 9],
  [66, 28, 9],
  [22, 40, 8],
  [42, 40, 10],
  [60, 42, 10],
  [78, 40, 8],
  [30, 54, 9],
  [50, 56, 10],
  [70, 54, 9],
  [40, 68, 8],
  [60, 68, 8],
];
function Floret({ x, y, r, o }) {
  const p = r * 0.62;
  return (
    <g fill="currentColor" fillOpacity={o}>
      <circle cx={x - p} cy={y} r={p} />
      <circle cx={x + p} cy={y} r={p} />
      <circle cx={x} cy={y - p} r={p} />
      <circle cx={x} cy={y + p} r={p} />
    </g>
  );
}
/** A blue hydrangea head on a champagne stem with two leaves. */
export function Hydrangea({ className = '' }) {
  return (
    <svg viewBox="0 0 100 140" aria-hidden="true" focusable="false" className={`text-[#B85838] ${className}`} fill="none">
      <svg
        x="0"
        y="0"
        width="100"
        height="140"
        viewBox="0 0 100 140"
        className="tlc-champagne text-[#5A5751]"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <path d="M50 74C50 98 48 118 44 138" />
        <path d="M49 102c-12-2-20-9-22-20 11 1 19 8 22 20z" fill="currentColor" fillOpacity="0.35" />
        <path d="M48 114c11-3 18-10 20-20-10 2-17 9-20 20z" fill="currentColor" fillOpacity="0.35" />
      </svg>
      {FLORETS.map(([x, y, r], i) => (
        <Floret key={`${x}-${y}`} x={x} y={y} r={r} o={0.16 + (i % 4) * 0.07} />
      ))}
      {FLORETS.map(([x, y]) => (
        <circle key={`c-${x}-${y}`} cx={x} cy={y} r="1.3" fill="currentColor" fillOpacity="0.55" />
      ))}
    </svg>
  );
}
