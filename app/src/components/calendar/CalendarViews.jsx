// The ways to look at it: a regular calendar (month, seven days, five days, a day; DR-2626), a list and a timeline (DR-2618).
import React, { useEffect, useRef, useState } from 'react';
import {
  addDays,
  allDayOf,
  blocksOf,
  clockWords,
  daysOf,
  faceOf,
  flyersOf,
  hoursOf,
  laneOf,
  marks,
  minutesOf,
  monthGrid,
  nowAt,
  onDay,
  partsOf,
  timeline,
} from '../../lib/live-calendar.js';
import { DAY_NAMES, longDate } from '../../lib/church-calendar.js';
import OpenRow from '../OpenRow.jsx';
import { useOpenRow } from '../../lib/open-rows.js';
import { motionBehavior } from '../../lib/gentle-motion.js';
import { BTN, RING } from '../wall/wall-look.js';
import { flags, timeWords } from './CalendarThing.jsx';

// Each group has its own mark, and its name is always beside it, so nothing is told by color alone. True red is never used (DR-0099).
const COLOR = {
  church: '#2F5D50',
  ours: '#1A1815',
  money: '#8A5A00',
  homes: '#1F4E79',
  projects: '#5B3F8C',
  classes: '#0B6B6B',
  orders: '#8A2F5B',
  practice: '#3A5A1C',
};
const look = (o) => ({ borderLeft: `6px ${o.team ? 'dashed' : 'solid'} ${COLOR[o.group]}` });
const faded = (o) => (o.off || o.done ? 'line-through' : '');

/** One thing on a day's list. */
export function Row({ o, onPick }) {
  const more = [laneOf(o), o.place, flags(o)].filter(Boolean).join(' · ');
  return (
    <li>
      <button
        type="button"
        className={`w-full text-left min-h-[52px] px-3 py-2 bg-white border border-[#E8E4DC] text-[#1A1815] flow-root ${RING} focus:outline`}
        style={look(o)}
        onClick={() => onPick(o)}
      >
        {o.picture && <img src={o.picture} alt="" loading="lazy" decoding="async" className="float-right ml-2 w-16 h-20 object-cover" />}
        <span className={`block text-base font-semibold ${faded(o)}`}>{o.title}</span>
        <span className="block text-sm">
          {timeWords(o)}
          {more ? ` · ${more}` : ''}
        </span>
      </button>
    </li>
  );
}
export function DayList({ list, day, onPick, empty = 'Nothing on this day.' }) {
  const here = onDay(list, day);
  return here.length ? (
    <ul className="space-y-1">
      {here.map((o) => (
        <Row key={`${o.key}:${o.on}`} o={o} onPick={onPick} />
      ))}
    </ul>
  ) : (
    <p className="text-base text-[#5A5751]">{empty}</p>
  );
}

/** A day's events as cards, side by side: slide across to see each, with its flyer, its time and its place (DR-2630). */
export function DayCards({ list, day, onPick, empty = 'Nothing on this day.' }) {
  const here = onDay(list, day); // by the clock, left to right (DR-2645)
  const faces = here.map((o) => faceOf(o, here));
  const some = faces.some(Boolean);
  const strip = useRef(null);
  const [open, setOpen] = useOpenRow();
  if (!here.length) return <p className="text-base text-[#5A5751]">{empty}</p>;
  const slide = (by) => strip.current?.scrollBy?.({ left: by * strip.current.clientWidth * 0.8, behavior: motionBehavior() });
  return (
    <div data-testid="day-cards">
      {here.length > 1 && (
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-base text-[#1A1815]">
            {here.length} on this day.{open ? '' : ' Slide to see each.'}
          </span>
          <OpenRow n={here.length} what={`what is on ${longDate(day)}`} open={open} setOpen={setOpen} className="ml-auto text-[#1A1815]" />
          <span className={open ? 'hidden' : 'hidden sm:flex gap-2'}>
            <button type="button" aria-label="Back" className={`${BTN} focus:outline`} onClick={() => slide(-1)}>
              ←
            </button>
            <button type="button" aria-label="Next" className={`${BTN} focus:outline`} onClick={() => slide(1)}>
              →
            </button>
          </span>
        </div>
      )}
      <ul
        ref={strip}
        className={open ? 'flex flex-wrap gap-3 pb-2' : 'flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2'}
        aria-label={`What is on ${longDate(day)}`}
      >
        {here.map((o, i) => (
          <li key={`${o.key}:${o.on}`} className={`snap-start shrink-0 ${here.length > 1 ? `${open ? 'w-full' : 'w-[78%]'} sm:w-72` : 'w-full sm:w-80'}`}>
            <button
              type="button"
              className={`w-full h-full text-left flex flex-col bg-white text-[#1A1815] border border-[#1A1815] overflow-hidden ${RING} focus:outline`}
              onClick={() => onPick(o)}
            >
              {faces[i] ? (
                <img
                  src={faces[i].src}
                  alt={faces[i].alt}
                  loading="lazy"
                  decoding="async"
                  data-face={faces[i].kind}
                  className={`block w-full h-64 ${faces[i].kind === 'person' ? 'bg-[#4E4E50]' : 'bg-[#1A1815]'} ${{ flyer: 'object-contain', person: 'object-contain', seal: 'object-contain p-6' }[faces[i].kind]}`}
                />
              ) : (
                <span
                  className={`flex items-center justify-center w-full ${some ? 'h-64' : 'h-24'} text-white text-2xl font-semibold px-3 text-center`}
                  style={{ background: COLOR[o.group] }}
                >
                  {o.clock ? clockWords(o.clock) : 'All day'}
                </span>
              )}
              <span className="block p-3">
                <span className={`block text-lg font-semibold ${faded(o)}`}>{o.title}</span>
                {o.said && <span className="block text-base">{o.said}</span>}
                <span className="block text-base">{timeWords(o)}</span>
                {o.place && <span className="block text-base">{o.place}</span>}
                <span className="block text-sm text-[#5A5751]">{[laneOf(o), flags(o)].filter(Boolean).join(' · ')}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const BIG = 'poetech.calendar.big';
const kept = () => {
  try {
    return window.localStorage.getItem(BIG) === 'yes';
  } catch {
    return false;
  }
};
/** A month of squares. What is on a day is in its square; tap the square and the day drops open under its week. */
export function MonthView({ list, day, today, onDay: pickDay, onPick }) {
  const rows = monthGrid(partsOf(day));
  // What comes once in the month stands out from what comes every week, as it does on the church's own page. Never in true red (DR-0099).
  const times = new Map();
  list.forEach((o) => times.set(o.title, (times.get(o.title) || 0) + 1));
  const once = (o) => o.group === 'church' && o.kind !== 'weekly' && times.get(o.title) === 1;
  const [shut, setShut] = useState(false);
  const [big, setBig] = useState(kept());
  const words = big ? 'block' : 'hidden sm:block';
  const small = big ? 'hidden' : 'sm:hidden';
  const grow = () => {
    setBig(!big);
    try {
      window.localStorage.setItem(BIG, big ? '' : 'yes');
    } catch {
      /* this visit only */
    }
  };
  const tap = (k) => {
    setShut(k === day && !shut);
    pickDay(k);
  };
  return (
    <div>
      {/* Only where the squares are too narrow for words (a phone held upright). */}
      <button type="button" aria-pressed={big} className={`sm:hidden ${BTN} focus:outline mb-2`} onClick={grow}>
        {big ? 'Fit the whole month' : 'Bigger squares'}
      </button>
      <div className="overflow-x-auto">
        <table className={`w-full table-fixed border-collapse bg-white ${big ? 'min-w-[800px]' : ''}`} data-testid="calendar-month">
          <thead>
            <tr>
              {DAY_NAMES.map((d) => (
                <th key={d} scope="col" className="text-sm font-semibold text-[#1A1815] py-2">
                  <abbr title={d} className="no-underline">
                    {d.slice(0, 3)}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <React.Fragment key={r.find(Boolean) || i}>
                <tr>
                  {r.map((k, j) => {
                    if (!k) return <td key={j} className="border border-[#E8E4DC] bg-[#FAF8F4]" />;
                    const here = onDay(list, k);
                    const open = k === day && !shut;
                    const flyers = [...new Set(here.filter((o) => o.picture && !o.off).map((o) => o.picture))]; // every one put out for that day (DR-2667)
                    const flyer = flyers[0];
                    return (
                      <td key={k} className="border border-[#E8E4DC] p-0 align-top h-px">
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`${longDate(k)}, ${here.length === 1 ? '1 thing' : `${here.length} things`}`}
                          className={`w-full h-full min-h-[72px] sm:min-h-[108px] p-1 text-left flex flex-col relative overflow-hidden text-[#1A1815] ${open ? 'bg-[#FAF8F4] border-2 border-[#1A1815]' : 'bg-white border-2 border-transparent'} ${RING} focus:outline`}
                          onClick={() => tap(k)}
                        >
                          <span
                            className={`self-start inline-flex items-center justify-center min-w-[28px] h-7 px-1 text-base relative z-10 ${k === today ? 'bg-[#1A1815] text-white font-bold rounded-full' : flyer ? 'font-semibold bg-white' : ''}`}
                          >
                            {partsOf(k).day}
                          </span>
                          {/* A phone held upright has no room for words: the flyer fills the square, or a bar for each thing. Tapped, it opens in words. */}
                          {flyer && (
                            <span
                              className={`${small} absolute inset-0 grid ${flyers.length > 2 ? 'grid-cols-2' : ''} ${flyers.length > 1 ? 'grid-rows-2' : ''}`}
                            >
                              {flyers.slice(0, 4).map((src) => (
                                <img key={src} src={src} alt="" loading="lazy" decoding="async" data-flyer className="w-full h-full min-h-0 object-cover" />
                              ))}
                            </span>
                          )}
                          {flyer && here.length > 1 && (
                            <span className={`${small} relative mt-auto self-end bg-white text-[#1A1815] text-sm font-semibold px-1`} aria-hidden="true">
                              +{here.length - 1}
                            </span>
                          )}
                          <span className={`${flyer ? 'hidden' : small} w-full mt-auto`} aria-hidden="true">
                            {here.slice(0, 3).map((o) => (
                              <span key={`${o.key}:${o.on}`} data-bar className="block h-[5px] mb-[3px]" style={{ background: COLOR[o.group] }} />
                            ))}
                            {here.length > 3 && <span className="block text-sm leading-none">+{here.length - 3}</span>}
                          </span>
                          {/* Anywhere wider it reads as the church's printed month does: the time, then the whole name, one under the other. */}
                          <span className={`${words} w-full mt-1`} data-words>
                            {here.map((o) => (
                              <span
                                key={`${o.key}:${o.on}`}
                                className={`block text-sm leading-snug mb-1.5 [overflow-wrap:anywhere] hyphens-auto ${faded(o)}`}
                                lang="en"
                              >
                                {o.clock && <span className="block font-semibold">{clockWords(o.clock)}</span>}
                                <span className={once(o) ? 'font-semibold text-[#B85838]' : ''}>{o.title}</span>
                                {o.picture && !o.off && <img src={o.picture} alt="" decoding="async" data-flyer className="block w-full h-auto mt-1" />}
                              </span>
                            ))}
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
                {r.includes(day) && !shut && (
                  <tr>
                    <td colSpan={7} className="border-2 border-[#1A1815] p-3" data-testid="calendar-open-day">
                      <h3 className="text-lg font-semibold text-[#1A1815] mb-2">{longDate(day)}</h3>
                      <DayCards list={list} day={day} onPick={onPick} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const TALL = 60; // one hour
/** Hours down the side and days across, as on any calendar. `look`: 'day', 'five' (Monday to Friday) or 'seven'. */
export function HoursView({ list, look: which, day, today, clock, onDay: pickDay, onPick }) {
  const days = daysOf(which, day);
  const [first, last] = hoursOf(list, days);
  const top = (m) => ((Math.max(first * 60, Math.min(last * 60, m)) - first * 60) / 60) * TALL;
  const now = minutesOf(clock);
  const box = useRef(null);
  const at = days.indexOf(day);
  useEffect(() => {
    const el = box.current?.querySelectorAll('[data-day-head]')[at];
    // Only when the chosen day is out of sight: a week that fits is never pushed aside.
    if (el && el.offsetLeft + el.offsetWidth > box.current.clientWidth) box.current.scrollLeft = Math.max(0, el.offsetLeft - 64);
  }, [at, which]);
  // A day with things side by side is given more room, so each name can be read; the page itself never moves sideways.
  const room = (k) => Math.max(which === 'seven' ? 5 : 3.75, Math.min(9, 4.5 * Math.max(0, ...blocksOf(list, k).map((b) => (b.cols > 1 ? b.cols : 0)))));
  const grid = { gridTemplateColumns: `3.5rem ${days.map((k) => `minmax(${room(k)}rem, 1fr)`).join(' ')}` };
  const wide = days.some((k) => allDayOf(list, k).length);
  return (
    <div>
      <div
        ref={box}
        className="overflow-x-auto bg-white border border-[#1A1815] relative"
        data-testid={`calendar-${which}`}
        tabIndex={0}
        role="region"
        aria-label="Hours of the day"
      >
        <div className="grid" style={grid}>
          <span className="sticky left-0 z-20 bg-white border-b border-[#1A1815]" />
          {days.map((k) => (
            <button
              key={k}
              type="button"
              data-day-head
              aria-pressed={k === day}
              aria-label={longDate(k)}
              className={`min-h-[52px] border-l border-b border-[#1A1815] text-center ${k === day ? 'bg-[#1A1815] text-white' : 'bg-white text-[#1A1815]'} ${RING} focus:outline`}
              onClick={() => pickDay(k)}
            >
              <span className="block text-sm">{DAY_NAMES[new Date(`${k}T00:00:00Z`).getUTCDay()].slice(0, 3)}</span>
              <span className={`block text-lg leading-tight ${k === today ? 'font-bold underline' : 'font-semibold'}`}>{partsOf(k).day}</span>
            </button>
          ))}
          {wide && <span className="sticky left-0 z-20 bg-white border-b border-[#1A1815] text-sm text-[#1A1815] p-1">All day</span>}
          {wide &&
            days.map((k) => (
              <span key={k} className="border-l border-b border-[#1A1815] p-0.5 min-w-0">
                {allDayOf(list, k).map((o) => (
                  <button
                    key={`${o.key}:${o.on}`}
                    type="button"
                    className={`block w-full min-h-[36px] text-left text-sm px-1 mb-0.5 truncate bg-white text-[#1A1815] border border-[#E8E4DC] ${faded(o)} ${RING} focus:outline`}
                    style={look(o)}
                    onClick={() => onPick(o)}
                  >
                    {o.title}
                  </button>
                ))}
              </span>
            ))}
          <span className="sticky left-0 z-20 bg-white relative" style={{ height: (last - first) * TALL }}>
            {Array.from({ length: last - first }, (_, i) => (
              <span key={i} className="absolute right-1 text-sm text-[#1A1815] whitespace-nowrap" style={{ top: i * TALL + 1 }}>
                {clockWords(`${String(first + i).padStart(2, '0')}:00`).replace(':00', '')}
              </span>
            ))}
          </span>
          {days.map((k) => (
            <div
              key={k}
              className={`relative border-l border-[#1A1815] ${k === today ? 'bg-[#FAF8F4]' : ''}`}
              style={{ height: (last - first) * TALL }}
              data-column={k}
            >
              {Array.from({ length: last - first }, (_, i) => (
                <span key={i} aria-hidden="true" className="absolute left-0 right-0 border-t border-[#E8E4DC]" style={{ top: i * TALL }} />
              ))}
              {k === today && now !== null && now >= first * 60 && now <= last * 60 && (
                <span
                  aria-hidden="true"
                  data-testid="calendar-now"
                  className="absolute left-0 right-0 border-t-2 border-[#B85838] z-10"
                  style={{ top: top(now) }}
                />
              )}
              {blocksOf(list, k).map((b) => (
                <button
                  key={b.o.key}
                  type="button"
                  aria-label={`${b.o.title}, ${longDate(k)}, ${timeWords(b.o)}`}
                  className={`absolute flex flex-col justify-start text-left text-white text-sm leading-tight px-1 py-0.5 overflow-hidden ${faded(b.o)} ${RING} focus:outline`}
                  style={{
                    top: top(b.from) + 1,
                    height: Math.max(32, top(b.to) - top(b.from) - 2),
                    left: `calc(${(b.col / b.cols) * 100}% + 1px)`,
                    width: `calc(${100 / b.cols}% - 2px)`,
                    background: COLOR[b.o.group],
                    border: b.o.team ? '2px dashed #fff' : 0,
                  }}
                  onClick={() => onPick(b.o)}
                >
                  <span className="block font-semibold hyphens-auto">{b.o.title}</span>
                  <span className="block whitespace-nowrap">{clockWords(b.o.clock)}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <h3 className="text-lg font-semibold text-[#1A1815] mt-4 mb-2">{longDate(day)}</h3>
      <DayCards list={list} day={day} onPick={onPick} />
    </div>
  );
}

/** Every flyer the church put out, once each: what is coming, then what has been (DR-2667). */
export function FlyersView({ list, today, onPick }) {
  const { coming, been } = flyersOf(list, today);
  if (!coming.length && !been.length) return <p className="text-base text-[#5A5751]">No flyers in this year.</p>;
  const wall = (title, all) =>
    all.length > 0 && (
      <section key={title}>
        <h3 className="text-lg font-semibold text-[#1A1815] mb-2">
          {title} ({all.length})
        </h3>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {all.map(({ o, days }) => (
            <li key={`${o.key}:${o.on}`}>
              <button
                type="button"
                className={`w-full h-full text-left flex flex-col bg-white text-[#1A1815] border border-[#1A1815] overflow-hidden ${RING} focus:outline`}
                onClick={() => onPick(o)}
              >
                <img src={o.picture} alt={faceOf(o).alt} loading="lazy" decoding="async" className="block w-full h-44 sm:h-64 object-contain bg-[#1A1815]" />
                <span className="block p-2">
                  <span className={`block text-base font-semibold ${faded(o)}`}>{o.said || o.title}</span>
                  <span className="block text-sm">{longDate(o.on)}</span>
                  {days > 1 && <span className="block text-sm">{days} days</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  return (
    <div className="space-y-5" data-testid="calendar-flyers">
      {wall('Coming up', coming)}
      {wall('What we have done', been)}
    </div>
  );
}

export function ListView({ list, from, to, onPick }) {
  const days = [];
  for (let k = from; k <= to; k = addDays(k, 1)) if (list.some((o) => (o.on < from ? from : o.on) === k)) days.push(k);
  if (!days.length) return <p className="text-base text-[#5A5751]">Nothing between these days.</p>;
  return (
    <div className="space-y-4" data-testid="calendar-list">
      {days.map((k) => (
        <section key={k}>
          <h3 className="text-base font-semibold text-[#1A1815] mb-1">{longDate(k)}</h3>
          <ul className="space-y-1">
            {list
              .filter((o) => (o.on < from ? from : o.on) === k)
              .map((o) => (
                <Row key={`${o.key}:${o.on}`} o={o} onPick={onPick} />
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Lanes down, time across: a project plan, a Sunday hour by hour, or a year of weekly things, by the same drawing. */
export function TimelineView({ list, scale, day, today, clock, onPick, onDay: pickDay }) {
  const lanes = timeline(list, scale, day);
  const top = marks(scale, day);
  const now = nowAt(scale, day, today, clock);
  if (!lanes.length) return <p className="text-base text-[#5A5751]">Nothing here in this time.</p>;
  const NAME = 'w-full sm:w-[28%] lg:w-[22%] shrink-0 pr-2'; // on a phone the name stands over its bar, so the whole width is time
  const last = (m) => (m.at > 0.93 ? { right: 0 } : { left: `${m.at * 100}%` });
  return (
    <div className="overflow-x-auto bg-white border border-[#1A1815]" data-testid="calendar-timeline" tabIndex={0} role="region" aria-label="Timeline">
      <div className="sm:min-w-[620px] p-2">
        <div className="sm:flex">
          <div className={`hidden sm:block ${NAME}`} />
          <div className="relative flex-1 h-7">
            {top.map((m, i) => (
              <span
                key={m.at}
                className={`absolute top-0 text-sm text-[#1A1815] whitespace-nowrap ${top.length > 7 && i % 2 ? 'hidden sm:inline' : ''}`}
                style={last(m)}
              >
                {m.day && scale !== 'day' ? (
                  <button type="button" className={`underline ${RING} focus:outline`} onClick={() => pickDay(m.day)}>
                    {m.words}
                  </button>
                ) : (
                  m.words
                )}
              </span>
            ))}
          </div>
        </div>
        {lanes.map((l) => (
          <section key={l.lane} aria-label={l.lane}>
            <h3 className="text-base font-bold text-[#1A1815] border-t border-[#1A1815] pt-2 mt-1">{l.lane}</h3>
            {l.rows.map((r) => (
              <div key={r.key} className="sm:flex items-stretch">
                <button
                  type="button"
                  className={`${NAME} text-left text-sm text-[#1A1815] min-h-[44px] py-1 ${faded(r.o)} ${RING} focus:outline`}
                  onClick={() => onPick(r.bars[0].o)}
                >
                  {r.title}
                  {scale === 'day' && <span className="block font-semibold">{timeWords(r.o)}</span>}
                </button>
                <div className="relative flex-1 min-h-[44px] border-b border-[#E8E4DC]">
                  {top.map((m) => (
                    <span key={m.at} aria-hidden="true" className="absolute top-0 bottom-0 border-l border-[#E8E4DC]" style={{ left: `${m.at * 100}%` }} />
                  ))}
                  {now !== null && (
                    <span
                      aria-hidden="true"
                      data-testid="calendar-now"
                      className="absolute top-0 bottom-0 border-l-2 border-[#B85838] z-10"
                      style={{ left: `${now * 100}%` }}
                    />
                  )}
                  {r.bars.map((b) => (
                    <button
                      key={`${b.o.key}:${b.o.on}`}
                      type="button"
                      title={`${b.o.title}, ${longDate(b.o.on)}, ${timeWords(b.o)}`}
                      aria-label={`${b.o.title}, ${longDate(b.o.on)}, ${timeWords(b.o)}`}
                      className={`absolute text-white text-sm px-1 text-left overflow-hidden whitespace-nowrap ${RING} focus:outline`}
                      style={{
                        left: `${b.left * 100}%`,
                        width: `${b.width * 100}%`,
                        minWidth: 12,
                        top: 6,
                        bottom: 6,
                        background: COLOR[b.o.group],
                        opacity: b.o.off || b.o.done ? 0.5 : 1,
                        outlineOffset: 1,
                        border: b.o.team ? '2px dashed #fff' : 0,
                      }}
                      onClick={() => onPick(b.o)}
                    >
                      {b.width > 0.12 ? (scale === 'day' ? timeWords(b.o) : b.o.title) : ''}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
