// =============================================================================
// HeaderMore — the controls a person needs only at times, one press away
// =============================================================================
// Darrell 2026-12-01, on the open header filling the top of a tablet: "The header
// should be able to be using less space... make sense?" Measured that day at his
// tablet's width (901 px): the open header stood 307 px tall, and one whole row
// of it was the reading-voice picker and the twelve theme swatches, controls a
// person sets once. They now sit behind one labelled button in the same row.
// Open, they are exactly where they were; closed, the row is gone. The choice is
// remembered on the device, so a person who wants them always showing has them.
// The controls stay mounted either way (only hidden), so nothing they hold is
// lost and nothing that looks for them stops finding them.
//
// Darrell, the same day, at A+ on the tablet: the header was still half the
// screen, with "a lot of open spaces inside of the header", and "we only need
// certain things at times and we always need the text size adjusters". So
// More now also holds the tier and profile switchers, Subscribe, Install and
// Share, and the release and build line (DR-1769). The text size, help, the
// garage and the bell stay in the row, always.
//
// What the two controls are (their notes moved here from the shell, which has a
// line budget): the reading-voice picker is the HEAR half of the comfort
// controls -- pick once, every page reads in it, saved to the account so it
// follows the person to any device. The theme swatches draw from the shared
// registry (THEMES, theme-css.js), never a second hardcoded list: a hand-kept
// row once omitted CREAM, the first-run default (DR-0524).
// =============================================================================
import React, { useState } from 'react';

export const HEADER_MORE_KEY = 'poe-header-more';

function remembered() {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(HEADER_MORE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function HeaderMore({ children, label = 'More' }) {
  const [open, setOpen] = useState(remembered);
  const toggle = () => {
    try {
      if (open) window.localStorage.removeItem(HEADER_MORE_KEY);
      else window.localStorage.setItem(HEADER_MORE_KEY, '1');
    } catch {
      /* a private window keeps the choice for this visit only */
    }
    setOpen(!open);
  };
  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="header-more-controls"
        title={open ? 'Hide the controls you only need at times' : 'Show Subscribe, Install, Share, the reading voice, colors and the build'}
        className="text-[0.625rem] uppercase tracking-wider px-2 py-1.5 min-h-[36px] border border-[#1A1815] text-[#1A1815] bg-white hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
        data-testid="header-more-toggle"
      >
        {label} {open ? '▴' : '▾'}
      </button>
      <span id="header-more-controls" className={open ? 'contents' : 'hidden'} data-testid="header-more-controls" data-open={open ? 'true' : 'false'}>
        {children}
      </span>
    </>
  );
}
