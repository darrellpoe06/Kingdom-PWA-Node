// The four ways to look at it: month, week, list and timeline (DR-2618).
import React from 'react';
import { addDays, laneOf, marks, monthGrid, nowAt, onDay, partsOf, timeline, weekStart } from '../../lib/live-calendar.js';
import { DAY_NAMES, longDate } from '../../lib/church-calendar.js';
import { RING } from '../wall/wall-look.js';
import { flags, timeWords } from './CalendarThing.jsx';

// Each group has its own mark, and its name is always beside it, so nothing is told by color alone. True red is never used (DR-0099).
const COLOR = { church: '#2F5D50', ours: '#1A1815', money: '#8A5A00', homes: '#1F4E79', projects: '#5B3F8C', classes: '#0B6B6B' };
const look = (o) => ({ borderLeft: `6px ${o.team ? 'dashed' : 'solid'} ${COLOR[o.group]}` });
const faded = (o) => (o.off || o.done ? 'line-through' : '');

/** One thing on a day's list. */
export function Row({ o, onPick }) {
  const more = [laneOf(o), o.place, flags(o)].filter(Boolean).join(' · ');
  return (
    <li>
      <button
        type="button"
        className={`w-full text-left min-h-[52px] px-3 py-2 bg-white border border-[#E8E4DC] text-[#1A1815] ${RING} focus:outline`}
        style={look(o)}
        onClick={() => onPick(o)}
      >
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

export function MonthView({ list, day, today, onDay: pickDay, onPick }) {
  const rows = monthGrid(partsOf(day));
  return (
    <div>
      <table className="w-full table-fixed border-collapse bg-white" data-testid="calendar-month">
        <thead>
          <tr>
            {DAY_NAMES.map((d) => (
              <th key={d} scope="col" className="text-sm font-semibold text-[#1A1815] py-1">
                <abbr title={d} className="no-underline">
                  {d.slice(0, 3)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.find(Boolean) || i}>
              {r.map((k, j) => {
                if (!k) return <td key={j} className="border border-[#E8E4DC] bg-[#FAF8F4]" />;
                const here = onDay(list, k);
                return (
                  <td key={k} className="border border-[#E8E4DC] p-0 align-top">
                    <button
                      type="button"
                      aria-pressed={k === day}
                      aria-label={`${longDate(k)}, ${here.length === 1 ? '1 thing' : `${here.length} things`}`}
                      className={`w-full min-h-[64px] md:min-h-[112px] p-1 text-left align-top flex flex-col ${k === day ? 'bg-[#1A1815] text-white' : 'bg-white text-[#1A1815]'} ${RING} focus:outline`}
                      onClick={() => pickDay(k)}
                    >
                      <span className={`text-base ${k === today ? 'font-bold underline' : ''}`}>{partsOf(k).day}</span>
                      {here.length > 0 && <span className="text-sm md:hidden">{here.length}</span>}
                      <span className="hidden md:block w-full">
                        {here.slice(0, 3).map((o) => (
                          <span key={`${o.key}:${o.on}`} className={`block text-sm truncate pl-1 ${faded(o)}`} style={look(o)}>
                            {o.title}
                          </span>
                        ))}
                        {here.length > 3 && <span className="block text-sm">and {here.length - 3} more</span>}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <h3 className="text-lg font-semibold text-[#1A1815] mt-4 mb-2">{longDate(day)}</h3>
      <DayList list={list} day={day} onPick={onPick} />
    </div>
  );
}

export function WeekView({ list, day, today, onPick }) {
  const start = weekStart(day);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-7 gap-3" data-testid="calendar-week">
      {DAY_NAMES.map((name, i) => {
        const k = addDays(start, i);
        return (
          <section key={k} aria-label={longDate(k)}>
            <h3 className={`text-base font-semibold mb-1 px-2 py-1 ${k === today ? 'bg-[#1A1815] text-white' : 'text-[#1A1815]'}`}>
              {name} {partsOf(k).day}
            </h3>
            <DayList list={list} day={k} onPick={onPick} empty="Nothing." />
          </section>
        );
      })}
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
