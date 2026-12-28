// A sideways row with its way to see everything: "View all 24", and "Slide" to put it back (DR-2490, lib/open-rows.js).
// Every row of cards that slides uses this, on every page. scripts and tests refuse one that does not.
import React from 'react';
import { FEW, useOpenRow } from '../lib/open-rows.js';

export default function OpenRow({ n, what = 'these', open, setOpen, className = '' }) {
  if (n <= FEW) return null;
  return (
    <button
      type="button"
      className={`font-semibold underline min-h-[44px] px-1 text-sm focus:outline focus:outline-2 focus:outline-current ${className}`}
      aria-expanded={open}
      aria-label={open ? `Slide ${what} sideways` : `View all ${n}: ${what}`}
      data-testid="open-row"
      onClick={() => setOpen(!open)}
    >
      {open ? 'Slide' : `View all ${n}`}
    </button>
  );
}

/** A whole row: slides under `slides`, wraps under `wraps`. */
export function CardRow({ what, slides, wraps, children, ...rest }) {
  const [open, setOpen] = useOpenRow();
  const cards = React.Children.toArray(children);
  return (
    <>
      <div className="flex justify-end">
        <OpenRow n={cards.length} what={what} open={open} setOpen={setOpen} />
      </div>
      <div className={open ? wraps : slides} {...rest}>
        {cards}
      </div>
    </>
  );
}
