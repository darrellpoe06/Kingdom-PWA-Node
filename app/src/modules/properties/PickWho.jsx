// Everyone, or only the ones you pick (DR-2395). One picker for every place that sends or
// writes to more than one person. Darrell 2026-12-25: "to, say, 2 tenants who are late and
// not to everybody else... everyone at the same time, but also specific individual people."
//
// `picked` is null for everyone, or a Set of ids. Picking starts with nobody, so nothing goes
// to a person nobody chose.
import React from 'react';
import { PLAIN, MAIN } from './NasShelf.jsx';

const RING = 'focus:outline focus:outline-2';
const has = (picked, id) => picked === null || picked.has(id);

/** The ones it goes to. */
export const theChosen = (people, picked) => people.filter((p) => has(picked, p.id));
/** What is left out, for a rule that keeps a list of those. */
export const theLeftOut = (people, picked) => people.filter((p) => !has(picked, p.id)).map((p) => p.id);

export default function PickWho({ people = [], picked, setPicked, all = 'Everyone', quick = [], disabled = false, id = 'who' }) {
  if (!people.length) return null;
  const n = theChosen(people, picked).length;
  const flip = (one) => {
    const next = new Set(picked || []);
    if (next.has(one)) next.delete(one);
    else next.add(one);
    setPicked(next);
  };
  return (
    <div className="my-2" data-testid={`pick-${id}`}>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Everyone, or only some">
        <button
          type="button"
          className={`${picked === null ? MAIN : PLAIN} ${RING}`}
          aria-pressed={picked === null}
          disabled={disabled}
          data-testid={`pick-all-${id}`}
          onClick={() => setPicked(null)}
        >
          {all} ({people.length})
        </button>
        <button
          type="button"
          className={`${picked !== null ? MAIN : PLAIN} ${RING}`}
          aria-pressed={picked !== null}
          disabled={disabled}
          data-testid={`pick-some-${id}`}
          onClick={() => picked === null && setPicked(new Set())}
        >
          Only the ones I pick
        </button>
        {quick
          .filter((q) => q.ids.length)
          .map((q) => (
            <button
              key={q.label}
              type="button"
              className={`${PLAIN} ${RING}`}
              disabled={disabled}
              data-testid={`pick-quick-${q.key}`}
              onClick={() => setPicked(new Set(q.ids))}
            >
              {q.label} ({q.ids.length})
            </button>
          ))}
      </div>
      {picked !== null && (
        <div className="mt-2 border border-[#E8E4DC] px-2" data-testid={`pick-list-${id}`}>
          <p className="flex flex-wrap items-center gap-x-4 text-sm text-[#1A1815]" aria-live="polite">
            <span>
              {n} of {people.length} picked
            </span>
            <button type="button" className={`underline min-h-[44px] ${RING}`} disabled={disabled} onClick={() => setPicked(new Set(people.map((p) => p.id)))}>
              Check all
            </button>
            <button type="button" className={`underline min-h-[44px] ${RING}`} disabled={disabled} onClick={() => setPicked(new Set())}>
              Uncheck all
            </button>
          </p>
          <div className="grid sm:grid-cols-2 gap-x-4">
            {people.map((p) => (
              <label key={p.id} className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
                <input
                  type="checkbox"
                  className="w-5 h-5"
                  checked={picked.has(p.id)}
                  disabled={disabled}
                  data-testid={`pick-${id}-${p.id}`}
                  onChange={() => flip(p.id)}
                />
                <span>
                  {p.label}
                  {p.about ? ` · ${p.about}` : ''}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
