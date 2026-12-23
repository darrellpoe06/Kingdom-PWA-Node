// =============================================================================
// doors-loaded — an empty list of homes is only "none" once the books said so
// =============================================================================
// Darrell, 2026-12-23, over real doors: "What happened to the doors!!!!?"
// The Real Estate tab read an empty list as "0 doors" while the read was still
// on its way, or had failed. Unknown is never rendered as zero (DR-0076 §8).
//
// 'known'   there are homes, or the database answered in full and holds none
// 'failed'  the last read did not complete
// 'waiting' nothing has answered on this device yet
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import { getSyncStamp, onSyncFreshness, requestResync } from './sync-freshness.js';

export function doorsLoaded(count, { stamp, failure } = getSyncStamp('rentals')) {
  if (count > 0) return 'known';
  if (failure && (!stamp || failure.at >= stamp.at)) return 'failed';
  return stamp ? 'known' : 'waiting';
}

const RETRY_MS = [3000, 8000, 20000];

/** The state above, live, with three quiet tries of its own after a failure. */
export function useDoorsLoaded(count) {
  const [, heard] = useState(0);
  const [tries, setTries] = useState(0);
  useEffect(() => onSyncFreshness((table) => table === 'rentals' && heard((n) => n + 1)), []);
  const state = doorsLoaded(count);
  useEffect(() => {
    if (state !== 'failed' || tries >= RETRY_MS.length) return undefined;
    const t = setTimeout(() => {
      setTries((n) => n + 1);
      requestResync('rentals').catch(() => {});
    }, RETRY_MS[tries]);
    return () => clearTimeout(t);
  }, [state, tries]);
  // Nothing is listening yet when the page has only just opened: open it again.
  const again = useCallback(async () => {
    const asked = await requestResync('rentals').catch(() => false);
    if (!asked) window.location.reload();
  }, []);
  return { state, again };
}
