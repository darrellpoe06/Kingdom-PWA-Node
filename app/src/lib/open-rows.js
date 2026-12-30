// A row that slides sideways can always be opened to show all of it, and the choice is kept (DR-1732, DR-2490).
//
// Darrell, 2026-12-01: "It should be open to view all when we want." And 2026-12-28, when a new page had left it out: "We do not
// slide to the left over and over again. We open it and look at all options." One choice for every row on every page.
import { useEffect, useState } from 'react';

export const OPEN_ROWS_KEY = 'poe-learn-rails-open'; // the key his phone already holds
const SAID = 'poe-rows-opened';
/** A row of this many or fewer fits most screens; the button would be noise. */
export const FEW = 2;

export function rowsOpen() {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(OPEN_ROWS_KEY) === '1';
  } catch {
    return false;
  }
}
export function openRows(open) {
  try {
    if (open) window.localStorage.setItem(OPEN_ROWS_KEY, '1');
    else window.localStorage.removeItem(OPEN_ROWS_KEY);
  } catch {
    /* a private window keeps the choice for this visit only */
  }
}

/** [open, setOpen] for one row. Opening one opens the others on the page that are listening. */
export function useOpenRow() {
  const [open, setOpen] = useState(rowsOpen);
  useEffect(() => {
    const hear = (e) => setOpen(!!e.detail);
    window.addEventListener(SAID, hear);
    return () => window.removeEventListener(SAID, hear);
  }, []);
  const set = (next) => {
    openRows(next);
    setOpen(next);
    window.dispatchEvent(new CustomEvent(SAID, { detail: next }));
  };
  return [open, set];
}
