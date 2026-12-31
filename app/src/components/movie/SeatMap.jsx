// The room as seats (DR-2583). One part of the room at a time, so every seat is big enough for a thumb; the rows slide sideways.
import React, { useState } from 'react';
import { drawRoom } from '../../lib/movie-night.js';
import { BTN, ON, RING } from '../wall/wall-look.js';

const LOOK = {
  open: 'bg-white text-[#1A1815] border-[#1A1815]',
  mine: 'bg-[#1A1815] text-white border-[#1A1815]',
  taken: 'bg-[#E8E4DC] text-[#5A5751] border-[#E8E4DC] line-through',
  off: 'bg-transparent text-[#5A5751] border-dashed border-[#8A857C]',
};
const SAYS = { open: 'open', mine: 'yours', taken: 'taken', off: 'not used' };

export default function SeatMap({ room, taken = [], picked = [], onTap, office = false }) {
  const [part, setPart] = useState(0);
  const parts = drawRoom(room, taken).filter((p) => p.rows.length); // a part not counted yet is not shown
  const at = parts[Math.min(part, parts.length - 1)];
  if (!at) return null;
  return (
    <div data-testid="seat-map">
      {parts.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Which part of the room">
          {parts.map((p, i) => (
            <button key={i} type="button" aria-pressed={at === p} className={`${at === p ? ON : BTN} focus:outline`} onClick={() => setPart(i)}>
              {p.name} · {p.rows.flatMap((r) => r.seats).filter((s) => s.state === 'open').length} open
            </button>
          ))}
        </div>
      )}
      <div className="text-center text-sm font-semibold text-[#1A1815] border-b-4 border-[#1A1815] pb-1 mb-3">The screen is this way</div>
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {at.rows.map((r) => (
            <div key={r.letter} className="flex items-center gap-1 mb-1">
              <span className="w-8 shrink-0 text-sm font-bold text-[#1A1815]">{r.letter}</span>
              {r.seats.map((s) => {
                const state = s.state === 'open' && picked.includes(s.id) ? 'mine' : s.state;
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-seat={s.id}
                    disabled={state === 'taken' || (state === 'off' && !office)}
                    aria-pressed={state === 'mine'}
                    aria-label={`${at.name}, row ${r.letter}, seat ${s.number}, ${SAYS[state]}${s.wheel ? ', wheelchair space' : ''}`}
                    className={`min-w-[44px] min-h-[44px] shrink-0 border-2 text-sm font-semibold ${LOOK[state]} ${RING}`}
                    onClick={() => onTap?.(s)}
                  >
                    {state === 'off' ? '×' : s.wheel ? `♿${s.number}` : s.number}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-[#5A5751]">
        White is open. Black is yours. Gray with a line is taken. ♿ is a wheelchair space. Slide a row sideways to see the rest.
      </p>
    </div>
  );
}
