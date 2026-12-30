// Beside the color circles, for a Samsung browser that paints its own dark mode over every
// color picked. Darrell 2026-12-25: "Colors are all black... only the text changes."
// Pages ask it not to (theme-css.js, `only`); a page cannot see whether it listened, so
// this asks the person, once, and never blocks a color.
import React, { useState } from 'react';

const KEPT = 'poe-browser-dark-note';
const DARK_THEMES = ['midnight', 'night'];

/** Samsung's browser, on a device set to dark. Nobody else is ever asked. */
export function mayDarken(win = typeof window === 'undefined' ? null : window) {
  try {
    return /SamsungBrowser\//.test(win.navigator.userAgent) && win.matchMedia('(prefers-color-scheme: dark)').matches === true;
  } catch {
    return false;
  }
}
const seen = () => {
  try {
    return window.localStorage.getItem(KEPT) === '1';
  } catch {
    return false;
  }
};

export default function BrowserDarkNote({ theme }) {
  const [done, setDone] = useState(seen);
  if (done || DARK_THEMES.includes(theme) || !mayDarken()) return null;
  return (
    <p className="w-full text-sm text-[#1A1815] flex flex-wrap items-center gap-x-3" role="note" data-testid="browser-dark-note">
      <span>Colors still look dark? Your browser is painting over them. Open the browser’s own menu and choose Light mode.</span>
      <button
        type="button"
        className="min-h-[44px] px-2 underline focus:outline focus:outline-2 focus:outline-[#B85838]"
        onClick={() => {
          try {
            window.localStorage.setItem(KEPT, '1');
          } catch {
            /* a private window: it goes for now */
          }
          setDone(true);
        }}
      >
        Got it
      </button>
    </p>
  );
}
