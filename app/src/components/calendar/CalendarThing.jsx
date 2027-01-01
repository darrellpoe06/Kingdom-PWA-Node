// One thing on the calendar, opened: when, where, who can see it, and where it is changed (DR-2618).
import React, { useEffect, useRef, useState } from 'react';
import { KINDS, clockWords, laneOf, repeatWords } from '../../lib/live-calendar.js';
import { longDate } from '../../lib/church-calendar.js';
import { FullPicture } from '../lovecorner/ChurchOfficeBoard.jsx';
import ServiceParts, { isService } from './ServiceParts.jsx';
import { BTN, RING } from '../wall/wall-look.js';

export const timeWords = (o) => (o.clock ? `${clockWords(o.clock)}${o.clockTo ? ` to ${clockWords(o.clockTo)}` : ''}` : 'All day');
/** The small words beside a name: called off, still asked for, short of people. */
export const flags = (o) =>
  [
    o.off && 'Called off',
    o.draft && 'Not published yet',
    o.done && 'Done',
    o.asked && 'Asked for, not settled',
    o.stuck && 'Held up',
    o.short > 0 && `Needs ${o.short} more`,
    o.me && 'You',
    o.waiting && 'Waiting for a signal',
  ]
    .filter(Boolean)
    .join(' · ');

export default function CalendarThing({ o, onClose, onOpen, onChange, onOff }) {
  const [ask, setAsk] = useState(false);
  const [big, setBig] = useState(false);
  const box = useRef(null);
  const shut = useRef(null);
  useEffect(() => {
    setAsk(false);
    setBig(false);
    box.current?.scrollIntoView?.({ block: 'nearest' });
  }, [o.key, o.on]);
  const kind = KINDS[o.kind];
  const ours = o.mine && ['event', 'church-event'].includes(o.kind) && !o.waiting;
  const again = repeatWords(o.repeats);
  return (
    <section ref={box} className="border-2 border-[#1A1815] bg-white p-4 text-[#1A1815]" data-testid="calendar-thing" aria-label={o.title}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-semibold">{o.title}</h3>
        <button type="button" className={`${BTN} focus:outline`} onClick={onClose}>
          Close
        </button>
      </div>
      <p className="text-base mt-1">
        {longDate(o.on)}
        {o.ends > o.on ? ` to ${longDate(o.ends)}` : ''}. {timeWords(o)}.
      </p>
      {o.picture && (
        <button
          type="button"
          className={`block mt-2 max-w-full border border-[#E8E4DC] ${RING} focus:outline`}
          onClick={() => setBig(true)}
          aria-label={`The flyer for ${o.title}, larger`}
        >
          <img src={o.picture} alt={`Flyer for ${o.title}`} className="block max-h-[26rem] max-w-full object-contain" />
        </button>
      )}
      {big && <FullPicture open={{ src: o.picture, alt: `Flyer for ${o.title}` }} onClose={() => setBig(false)} closeRef={shut} />}
      {o.place && <p className="text-base">{o.place}</p>}
      {flags(o) && <p className="text-base font-semibold">{flags(o)}</p>}
      {again && (
        <p className="text-base">
          {again}
          {o.until ? ` until ${longDate(o.until)}` : ''}
        </p>
      )}
      {o.note && <p className="text-base whitespace-pre-wrap mt-1">{o.note}</p>}
      {isService(o) && (
        <div className="mt-2">
          <ServiceParts o={o} named={false} />
        </div>
      )}
      <p className="text-sm text-[#5A5751] mt-2">
        {kind.words}. {laneOf(o)}.{' '}
        {o.kind === 'church-event' && (o.team ? 'Only this ministry’s team and the church office see it.' : 'Everybody in the church sees it.')}
      </p>
      {kind.from && <p className="text-sm text-[#5A5751]">This comes from {kind.from}. Change it there, and it changes here.</p>}
      <div className="flex flex-wrap gap-2 mt-3">
        {kind.open && onOpen && onOpen(kind.open, true) && (
          <button type="button" className={`${BTN} focus:outline`} onClick={() => onOpen(kind.open)}>
            Open it
          </button>
        )}
        {o.kind === 'phone' && onChange && (
          <button type="button" className={`${BTN} focus:outline`} onClick={() => onChange(o)}>
            Put it on the shared calendar
          </button>
        )}
        {ours && !ask && (
          <>
            <button type="button" className={`${BTN} focus:outline`} onClick={() => onChange(o)}>
              Change it
            </button>
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setAsk(true)}>
              Take it off
            </button>
          </>
        )}
        {ours && ask && (
          <div role="group" aria-label="Take it off" className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold w-full">Take {o.title} off the calendar?</span>
            {o.repeats !== 'none' && (
              <button type="button" className={`${BTN} focus:outline`} onClick={() => onOff(o, o.on)}>
                Only this day
              </button>
            )}
            <button type="button" className={`${BTN} focus:outline`} onClick={() => onOff(o, null)}>
              {o.repeats === 'none' ? 'Yes, take it off' : 'Every time'}
            </button>
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setAsk(false)}>
              Keep it
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
