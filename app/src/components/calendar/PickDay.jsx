// The same calendar, to pick a day from: everything on record is on it, and the day that is tapped is the day that is chosen (DR-2626).
import React, { useEffect, useMemo, useState } from 'react';
import { addDays, happening, monthGrid, partsOf, rangeOf, rangeWords, readThing, stepDay } from '../../lib/live-calendar.js';
import { BTN, ON } from '../wall/wall-look.js';
import CalendarThing from './CalendarThing.jsx';
import { HoursView, MonthView } from './CalendarViews.jsx';

const VIEWS = { month: 'Month', seven: '7 days', five: '5 days', day: 'Day' };
const isDay = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k || '');
/** What holds a room, as the calendar's own things. */
export const heldThings = (held, placeOf) =>
  (held || [])
    .map((h) =>
      readThing({
        kind: h.kind === 'movie' ? 'movie' : h.kind === 'rental' ? 'room' : 'service',
        id: h.id,
        title: h.title,
        starts_at: h.starts,
        ends_at: h.ends,
        place: placeOf(h.space),
      })
    )
    .filter(Boolean);

/** `read(from, to)` is the person's own calendar; `held` is what holds the rooms, shown even when the calendar cannot be read. `children`: one more look, a list. */
export default function PickDay({ day, today, clock = '', onDay, services, announced, held, read, children }) {
  const [view, setView] = useState('month');
  const [at, setAt] = useState(isDay(day) ? day : today);
  const [got, setGot] = useState({ things: [], ok: true, left: [] });
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (isDay(day)) setAt(day);
  }, [day]);
  const { from, to } = useMemo(() => {
    if (view === 'day') return { from: at, to: at };
    if (view !== 'month') return rangeOf('week', at);
    const cells = monthGrid(partsOf(at)).flat().filter(Boolean);
    return { from: cells[0], to: cells.at(-1) };
  }, [view, at]);
  useEffect(() => {
    if (!read) return undefined;
    let here = true;
    read(from, to).then((r) => here && setGot({ things: r.things || [], ok: r.ok, left: r.notRead || [] }));
    return () => {
      here = false;
    };
  }, [read, from, to]);
  const list = useMemo(() => {
    const ids = new Set(got.things.map((t) => t.id));
    const all = happening([...got.things, ...held.filter((h) => !ids.has(h.id))], services, from, to, announced);
    // A service with its own order for the day stands in for the weekly one at that hour.
    return all.filter((o) => o.kind !== 'weekly' || !all.some((x) => x.kind === 'service' && x.on === o.on && x.clock === o.clock));
  }, [got.things, held, services, announced, from, to]);
  const go = (k) => {
    setAt(k);
    setOpen(null);
  };
  const move = (dir) => go(view === 'month' ? stepDay('month', at, dir) : addDays(at, (view === 'day' ? 1 : 7) * dir));
  const choose = (k) => {
    go(k);
    if (k >= today) onDay(k);
  };
  const shown = { list, day: at, today, onDay: choose, onPick: setOpen };
  return (
    <div className="space-y-3 my-3" data-testid="pick-day">
      <div className="flex flex-wrap gap-2" role="group" aria-label="How to look at it">
        {Object.entries({ ...VIEWS, ...(children ? { list: 'List' } : {}) }).map(([k, w]) => (
          <button
            key={k}
            type="button"
            aria-pressed={view === k}
            className={`${view === k ? ON : BTN} focus:outline`}
            onClick={() => {
              setView(k);
              setOpen(null);
            }}
          >
            {w}
          </button>
        ))}
      </div>
      {view === 'list' ? (
        children
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={`${BTN} focus:outline`} aria-label="Earlier" onClick={() => move(-1)}>
              ←
            </button>
            <strong className="text-lg min-w-[9rem] text-center text-[#1A1815]" aria-live="polite">
              {rangeWords(view === 'seven' ? 'week' : view, at)}
            </strong>
            <button type="button" className={`${BTN} focus:outline`} aria-label="Later" onClick={() => move(1)}>
              →
            </button>
          </div>
          {(!got.ok || got.left.length > 0) && (
            <p role="status" className="text-sm font-semibold text-[#1A1815]">
              {got.ok ? `Not read just now: ${got.left.join(', ')}.` : 'Your whole calendar could not be read just now.'} What holds the rooms is here.
            </p>
          )}
          {open && <CalendarThing o={open} onClose={() => setOpen(null)} />}
          {view === 'month' ? <MonthView {...shown} /> : <HoursView {...shown} look={view} clock={clock} />}
        </>
      )}
    </div>
  );
}
