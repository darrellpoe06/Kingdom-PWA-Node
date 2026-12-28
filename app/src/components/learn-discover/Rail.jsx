// =============================================================================
// Rail — a row of lesson cards that slides sideways, and opens to show them all
// =============================================================================
// Darrell 2026-12-01, on a topic's lessons sliding off the right edge: "How can
// we see all options slinding to the right?!!!!! It should be open to view all
// when we want!!!!!!!!!!!!!!!!!!" and, on the shelf's count, "60 of 260?!!!!!!"
// Every lesson row on this page was a sideways strip with no other way to see
// it, and a topic handed out its lessons twelve at a time. A row with more than
// a couple of cards now carries one control, on the row it governs: "View all N"
// lays every card out in a grid that wraps, "Slide" puts the strip back. Where
// the row is holding lessons back (total > the cards drawn), View all also asks
// its owner for the rest (onAll), so N is the real total and the grid is whole.
// The choice is remembered on this device for every row on the page (one key),
// because a person who wants the open view wants it next time too. The cards
// are the same cards in both states, only laid out differently.
// =============================================================================
import React from 'react';
import { FEW, useOpenRow } from '../../lib/open-rows.js';

export default function Rail({ label = 'lessons', total, onAll, children }) {
  const cards = React.Children.toArray(children);
  const [open, setOpen] = useOpenRow();
  const all = Math.max(cards.length, total || 0);
  const toggle = () => {
    if (!open && onAll && all > cards.length) onAll();
    setOpen(!open);
  };
  return (
    <div className="ld-rail-wrap" data-testid="ld-rail-wrap">
      {all > FEW ? (
        <div className="ld-rail-bar">
          <button
            type="button"
            className="ld-link focus-visible:outline focus-visible:outline-2"
            aria-expanded={open}
            aria-label={open ? `Slide these ${label} sideways` : `View all ${all} ${label}`}
            onClick={toggle}
            data-testid="ld-rail-toggle"
          >
            {open ? 'Slide' : `View all ${all}`} <span aria-hidden="true">{open ? '←' : '→'}</span>
          </button>
        </div>
      ) : null}
      <div className={`ld-rail${open ? ' ld-rail-all' : ''}`}>{cards}</div>
    </div>
  );
}
