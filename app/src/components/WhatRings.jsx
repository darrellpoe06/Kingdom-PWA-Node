// =============================================================================
// WhatRings — each person picks what rings (DR-2387)
// =============================================================================
// Darrell 2026-12-25: "let the users pick which notifications they want." One switch for
// each kind and one for each day. Quiet never means gone: it waits in the list.
import React from 'react';
import { RING_GROUPS, DAYS, CHOICE_EVENT, choiceOf } from '../lib/arrival-choices.js';

const RING = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function WhatRings({ choice, win = window }) {
  const now = choiceOf(choice);
  const pick = (next) => win.dispatchEvent(new win.CustomEvent(CHOICE_EVENT, { detail: { ...now, ...next } }));
  return (
    <details className="mt-4 border-t border-[#E8E4DC]" data-testid="what-rings">
      <summary className={`min-h-[44px] flex items-center cursor-pointer text-base font-semibold text-[#1A1815] ${RING}`}>Choose what rings</summary>
      <p className="text-sm text-[#5A5751]">On: it rings and shows a number. Off: it waits here in the list, quietly.</p>
      <ul>
        {RING_GROUPS.map((g) => {
          const on = !!now.rings[g.key];
          return (
            <li key={g.key}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                data-testid={`ring-${g.key}`}
                onClick={() => pick({ rings: { ...now.rings, [g.key]: !on } })}
                className={`w-full min-h-[48px] py-2 flex items-center justify-between gap-3 text-left text-sm text-[#1A1815] ${RING}`}
              >
                <span>{g.says}</span>
                <span aria-hidden="true" className={`shrink-0 w-12 h-7 rounded-full p-0.5 transition-colors ${on ? 'bg-[#5A6E3D]' : 'bg-[#8A857C]'}`}>
                  <span className={`block w-6 h-6 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-sm font-semibold text-[#1A1815] mt-2" id="quiet-days">
        Quiet days
      </p>
      <p className="text-sm text-[#5A5751]">On these days nothing rings. It is all here when you are ready.</p>
      <div role="group" aria-labelledby="quiet-days" className="flex flex-wrap gap-2 mt-2">
        {DAYS.map((d, i) => {
          const on = now.quiet.includes(i);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              data-testid={`quiet-${d}`}
              onClick={() => pick({ quiet: on ? now.quiet.filter((x) => x !== i) : [...now.quiet, i].sort() })}
              className={`min-w-[48px] min-h-[44px] rounded-full border text-sm font-semibold ${RING} ${on ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#8A857C]'}`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </details>
  );
}
