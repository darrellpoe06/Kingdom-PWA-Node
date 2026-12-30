// =============================================================================
// WordFirst -- the verses a lesson stands on, at the top of the Read page
// =============================================================================
// DR-2193. The line printed every reference in one block: on L550 it was 740 pixels
// tall on a phone and pushed the lesson off the first screen (measured 2026-12-22).
// The first few are shown and the rest open in place. Not one reference is dropped.
// =============================================================================
import React from 'react';

export const SHOWN = 3;

/** ['Isaiah 10:1', ...] from the lesson's anchor line, in its own order. Pure. */
export function anchorRefs(refs) {
  return String(refs || '')
    .split(';')
    .map((r) => r.trim())
    .filter(Boolean);
}

export default function WordFirst({ refs }) {
  const all = anchorRefs(refs);
  if (!all.length) return null;
  const rest = all.slice(SHOWN);
  return (
    <div className="le-wordfirst">
      <span className="le-wordfirst-k">WORD-FIRST</span>
      <span className="le-wordfirst-ref">{all.slice(0, SHOWN).join('; ')}</span>
      {rest.length > 0 && (
        <details className="le-wordfirst-more">
          <summary className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            and {rest.length} more {rest.length === 1 ? 'verse' : 'verses'}
          </summary>
          <span className="le-wordfirst-ref">{rest.join('; ')}</span>
        </details>
      )}
    </div>
  );
}
