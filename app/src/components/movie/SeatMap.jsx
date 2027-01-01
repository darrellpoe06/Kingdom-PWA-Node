// The room as seats (DR-2583). The whole room is drawn small, the way a theater shows it; the part tapped is drawn large under it,
// with every seat of a row on a phone's screen (DR-2588).
import React, { useEffect, useRef, useState } from 'react';
import { drawRoom } from '../../lib/movie-night.js';
import { planOf } from '../../lib/room-plan.js';
import RoomPicture, { RoomLarge } from './RoomPicture.jsx';
import { BTN, RING } from '../wall/wall-look.js';

const LOOK = {
  open: 'bg-white text-[#1A1815] border-[#1A1815]',
  mine: 'bg-[#1A1815] text-white border-[#1A1815]',
  taken: 'bg-[#E8E4DC] text-[#5A5751] border-[#E8E4DC] line-through',
  off: 'bg-transparent text-[#5A5751] border-dashed border-[#8A857C]',
};
const SAYS = { open: 'open', mine: 'yours', taken: 'taken', off: 'not used' };
const partsOf = (room, taken) => drawRoom(room, taken).filter((p) => p.rows.length); // a part not counted yet is not shown
const seatsIn = (p) => p.rows.flatMap((r) => r.seats);
/** Which part of the room it is, counting the ones with no rows yet. */
const numberOf = (p) => Number(seatsIn(p)[0]?.id.split('-')[0]) - 1;
const Screen = () => <div className="text-center text-sm font-bold tracking-widest bg-[#1A1815] text-white py-1 mb-2">SCREEN</div>;

/** One part of the room, every seat a small square. */
function Dots({ part, picked }) {
  const wide = Math.max(...part.rows.map((r) => r.seats.length));
  return (
    <span aria-hidden="true" className="block w-full space-y-px mb-1">
      {part.rows.map((r) => (
        <span key={r.letter} className="flex justify-center gap-px">
          {r.seats.map((s) => (
            <span
              key={s.id}
              data-dot={s.id}
              className={`block aspect-square ${picked.includes(s.id) ? 'bg-[#1A1815]' : s.state === 'open' ? 'border border-[#5A5751]' : s.state === 'taken' ? 'bg-[#8A857C]' : ''}`}
              style={{ width: `${Math.min(12, 92 / wide)}%` }}
            />
          ))}
        </span>
      ))}
    </span>
  );
}
const across = (parts) => ({ gridTemplateColumns: `repeat(${Math.min(parts.length, 4)}, minmax(0, 1fr))` });

/** How wide the drawing's own place on the screen is, and as it changes: a phone opened wide, a tablet turned. */
function useWidth() {
  const box = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === 'undefined') return undefined;
    const o = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  return [box, width];
}
const WIDE = 600; // from here the whole room is shown with every seat ready to tap
const WIDE_PLAN = 1000; // and from here when it is drawn as it looks, which takes more room

function Seat({ part, row, s, picked, office, onTap, className, style }) {
  const state = s.state === 'open' && picked.includes(s.id) ? 'mine' : s.state;
  return (
    <button
      type="button"
      data-seat={s.id}
      disabled={state === 'taken' || (state === 'off' && !office)}
      aria-pressed={state === 'mine'}
      aria-label={`${part.name}, row ${row.letter}, seat ${s.number}, ${SAYS[state]}${s.wheel ? ', wheelchair space' : ''}`}
      className={`border-2 font-semibold ${LOOK[state]} ${className} ${RING}`}
      style={style}
      onClick={() => onTap?.(s)}
    >
      {state === 'off' ? '×' : s.wheel ? `♿${style ? '' : s.number}` : s.number}
    </button>
  );
}

/** Every seat in the house at once, larger or smaller. */
function WholeRoom({ parts, plan, picked, office, onTap, width }) {
  const [more, setMore] = useState(0);
  // The balcony is drawn behind the main floor, as it is.
  const floors = [parts.filter((p) => !p.up), parts.filter((p) => p.up)].filter((f) => f.length);
  const fit = Math.min(...floors.map((f) => Math.floor((width - f.length * 44) / f.reduce((n, p) => n + Math.max(...p.rows.map((r) => r.seats.length)), 0)) - 2));
  const size = Math.max(18, Math.min(36, plan ? Math.floor(width / plan.wide) - 2 : fit)) + more * 8;
  return (
    <div data-testid="whole-room">
      <div className="flex justify-end gap-2 mb-2">
        <button type="button" className={`${BTN} focus:outline`} aria-label="Smaller seats" disabled={more === 0} onClick={() => setMore(more - 1)}>
          −
        </button>
        <button type="button" className={`${BTN} focus:outline`} aria-label="Larger seats" disabled={size >= 44} onClick={() => setMore(more + 1)}>
          +
        </button>
      </div>
      <div className="overflow-x-auto pb-2">
        {plan ? (
          <RoomLarge
            plan={plan}
            u={size + 2}
            seat={(p, s, style) => (
              <Seat part={p} row={s} s={s} picked={picked} office={office} onTap={onTap} className="p-0 leading-none" style={style} />
            )}
          />
        ) : (
        <div className="min-w-max">
          <Screen />
          {floors.map((floor, f) => (
          <div key={f} className={`flex justify-center items-start gap-6 ${f ? 'mt-4 pt-4 border-t-2 border-[#1A1815]' : ''}`}>
            {floor.map((p, i) => (
              <div key={i}>
                {p.rows.map((r) => (
                  <div key={r.letter} className="flex items-center mb-0.5" style={{ gap: 2 }}>
                    <span className="w-4 shrink-0 text-xs font-bold text-[#1A1815]">{r.letter}</span>
                    <div className="flex-1 flex justify-center" style={{ gap: 2 }}>
                      {r.seats.map((s) => (
                        <Seat key={s.id} part={p} row={r} s={s} picked={picked} office={office} onTap={onTap} className="p-0 leading-none" style={{ width: size, height: size, fontSize: Math.min(14, size / 2) }} />
                      ))}
                    </div>
                  </div>
                ))}
                <p className="text-sm font-bold text-[#1A1815] text-center mt-1">
                  {p.name} · {seatsIn(p).filter((s) => s.state === 'open').length} open
                </p>
              </div>
            ))}
          </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}

/** Where somebody sits, on the whole room, for the ticket. */
export function WhereYouSit({ room, seats }) {
  const parts = partsOf(room);
  const plan = planOf(room);
  if (!seats.length || !parts.length) return null;
  if (plan) {
    return (
      <div data-testid="where-you-sit">
        <RoomPicture plan={plan} picked={seats} at={plan.parts.find((p) => p.seats.some((s) => seats.includes(s.id)))?.i} />
        <p className="text-sm mt-1">Your seats are the black ones, as you face the platform. Row A is nearest the platform, or the rail in the balcony.</p>
      </div>
    );
  }
  return (
    <div data-testid="where-you-sit">
      <Screen />
      <div className="grid gap-2" style={across(parts)}>
        {parts.map((p, i) => (
          <div key={i} className={`p-1 text-xs text-center ${seatsIn(p).some((s) => seats.includes(s.id)) ? 'border-2 border-[#1A1815] font-bold' : 'border-2 border-[#CFC9BD]'}`}>
            <Dots part={p} picked={seats} />
            {p.name}
          </div>
        ))}
      </div>
      <p className="text-sm mt-1">Your seats are the black ones, as you face the screen. Row A is nearest the screen.</p>
    </div>
  );
}

export default function SeatMap({ room, taken = [], picked = [], onTap, office = false }) {
  const parts = partsOf(room, taken);
  const plan = planOf(room, taken);
  // It opens on the largest part, which is where most people look first.
  const [part, setPart] = useState(() => Math.max(0, parts.findIndex((p) => seatsIn(p).length === Math.max(...parts.map((x) => seatsIn(x).length)))));
  const [box, width] = useWidth();
  const at = parts[Math.min(part, parts.length - 1)];
  if (!at) return null;
  const key = [
    ['mine', 'Yours', '1'],
    ['open', 'Open', '1'],
    ['taken', 'Taken', '1'],
    ['open', 'Wheelchair', '♿'],
  ];
  return (
    <div data-testid="seat-map" ref={box}>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-sm text-[#1A1815]" aria-label="What the colors mean">
        {key
          .filter(([, w]) => (office ? w !== 'Yours' && w !== 'Taken' : true))
          .map(([k, w, t]) => (
            <li key={w} className="flex items-center gap-1">
              <span aria-hidden="true" className={`inline-flex w-6 h-6 items-center justify-center border-2 text-xs ${LOOK[k]}`}>
                {t}
              </span>
              {w}
            </li>
          ))}
      </ul>
      {width >= (plan ? WIDE_PLAN : WIDE) && parts.length > 1 ? (
        <WholeRoom parts={parts} plan={plan} picked={picked} office={office} onTap={onTap} width={width} />
      ) : (
        <>
      {parts.length > 1 && (
        <>
          {plan ? (
            <RoomPicture plan={plan} picked={picked} at={numberOf(at)} onPart={(i) => setPart(Math.max(0, parts.findIndex((p) => numberOf(p) === i)))} />
          ) : (
            <Screen />
          )}
          <div className="grid gap-2 mb-4" style={plan ? { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } : across(parts)} role="group" aria-label="Which part of the room">
            {parts.map((p, i) => {
              const mine = seatsIn(p).filter((s) => picked.includes(s.id)).length;
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={at === p}
                  className={`min-h-[44px] p-1 border-2 bg-white text-[#1A1815] text-xs font-semibold flex flex-col ${plan ? 'justify-center' : 'justify-between'} focus:outline ${RING} ${at === p ? 'border-[#1A1815]' : 'border-[#CFC9BD]'}`}
                  onClick={() => setPart(i)}
                >
                  {!plan && <Dots part={p} picked={picked} />}
                  <span className="block w-full text-center">
                    {p.name} · {seatsIn(p).filter((s) => s.state === 'open').length} open{mine ? ` · ${mine} yours` : ''}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-base font-bold text-[#1A1815] mb-2 text-center">{at.name}</p>
        </>
      )}
      <Screen />
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {at.rows.map((r) => (
            <div key={r.letter} className="flex items-center gap-1 mb-1">
              <span className="w-5 shrink-0 text-sm font-bold text-[#1A1815]">{r.letter}</span>
              <div className="flex-1 flex justify-center gap-1">
                {r.seats.map((s) => (
                  <Seat key={s.id} part={at} row={r} s={s} picked={picked} office={office} onTap={onTap} className="flex-1 min-w-[27px] max-w-[44px] min-h-[44px] text-sm" />
                ))}
              </div>
              <span aria-hidden="true" className="w-5 shrink-0 text-right text-sm font-bold text-[#1A1815]">
                {r.letter}
              </span>
            </div>
          ))}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
