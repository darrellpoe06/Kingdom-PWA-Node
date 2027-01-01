// The church decides where a thing goes (DR-2648). Darrell 2027-01-01: "It can either be in a store or it can be given away, but I think the church is the
// ones that would decide that." What the giver asked for is still shown.
import React from 'react';
import { GOES } from '../../lib/clothes-store.js';
import { BTN, ON } from '../wall/wall-look.js';

/** Pure. Where a gift stands now: its own word, and 'community' once the church's first days are over. */
export const goesNow = (g) => (g.shown === 'church-first' && g.church_until && new Date(g.church_until) <= new Date() ? 'community' : g.shown || 'ministry');

export default function WhereItGoes({ what, at = 'ministry', wish, onShow }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-semibold">Where does it go? The church decides.</p>
      {wish && (
        <p className="text-sm">
          Whoever gave it asked for: {wish === 'ministry' ? 'the clothes ministry gives it away' : 'our church first, then the community'}.
        </p>
      )}
      <div role="group" aria-label={`Where ${what} goes`} className="flex flex-wrap gap-2">
        {Object.entries(GOES).map(([k, w]) => (
          <button key={k} type="button" aria-pressed={at === k} className={`${at === k ? ON : BTN} focus:outline`} onClick={() => at !== k && onShow(k, w)}>
            {w}
          </button>
        ))}
      </div>
    </div>
  );
}
