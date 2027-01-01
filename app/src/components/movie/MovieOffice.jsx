// Running a movie night (DR-2583): the cause, the room, who gave permission to show it, who is coming, and the gifts that came.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { churchInstanceId } from '../../lib/church-instance.js';
import { addDays, longDate, servicesOnDate } from '../../lib/church-calendar.js';
import { announcedBy, weeklyServices } from '../../lib/default-church.js';
import { readCalendar } from '../../lib/live-calendar-sync.js';
import { CAMPUSES } from '../../lib/venue-rental.js';
import {
  COUNTED,
  MOST_PEOPLE,
  PERMISSIONS,
  addCause,
  causesWeKeep,
  churchDayAndTime,
  churchTime,
  countRoom,
  dayBeside,
  extraChairs,
  markHold,
  money,
  nightWords,
  nightsWeKeep,
  plainWhy,
  readMoney,
  readRows,
  roomAsItIs,
  roomsHeld,
  saveNight,
  seatWords,
  usualRoom,
  whoIsComing,
  withExtraChairs,
} from '../../lib/movie-night.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import PickDay, { heldThings } from '../calendar/PickDay.jsx';
import SeatMap from './SeatMap.jsx';

const LIVE = { church: churchInstanceId, nightsWeKeep, causesWeKeep, addCause, saveNight, whoIsComing, markHold, roomsHeld, readCalendar };
const LABEL = 'block text-sm font-semibold text-[#1A1815] my-2';
/** The rooms, by the names Campus Rentals uses: the main church, where the big screen is, comes first. */
const HOUSE = { north: 'Main church', south: 'E-MEG Christian Center, across the street' };
const SPACES = CAMPUSES.flatMap((c) =>
  c.spaces.filter((s) => !s.wholeCampus && !/kitchen/.test(s.id)).map((s) => ({ id: s.id, words: `${s.name}, ${HOUSE[c.id]}` }))
);
const spaceWords = (id) => SPACES.find((s) => s.id === id)?.words || '';
const STATUS = { draft: 'Not open yet', open: 'Open', called_off: 'Called off', over: 'Over' };

/** The chairs are already there (DR-2625): the map first, extra chairs if any came in, and the usual chairs only for the day they really change. */
function RoomRows({ room, onRoom, counted, most }) {
  const usual = (room.sections || []).filter((s) => !s.extra);
  const rowsOf = (sections) => sections.filter((s) => !s.extra).map((s) => (s.rows || []).join(', '));
  const [text, setText] = useState(() => rowsOf(room.sections || []));
  const [extra, setExtra] = useState(() => String(extraChairs(room) || ''));
  const [rows, setRows] = useState('');
  const [seats, setSeats] = useState('');
  const all = countRoom(room).all;
  // A change to the usual chairs keeps the extra ones, which always stand last.
  const change = (sections) => onRoom(withExtraChairs({ ...usualRoom(room), sections }, extraChairs(room)));
  const set = (i, more) => change(usual.map((s, k) => (k === i ? { ...s, ...more } : s)));
  const write = (i, value) => {
    setText((t) => t.map((x, k) => (k === i ? value : x)));
    set(i, { rows: readRows(value) });
  };
  const add = () => {
    const n = Math.min(60, Number(rows) || 0);
    const k = Math.min(60, Number(seats) || 0);
    if (!n || !k) return;
    const made = Array(n).fill(k);
    setText((t) => [...t, made.join(', ')]);
    change([...usual, { name: ['Left', 'Right', 'Middle'][usual.length] || `Part ${usual.length + 1}`, rows: made }]);
  };
  const bring = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 3);
    setExtra(value);
    onRoom(withExtraChairs(room, value));
  };
  const changed = counted && JSON.stringify(usual.map((s) => s.rows)) !== JSON.stringify(counted.sections.map((s) => s.rows));
  const putBack = () => {
    setText(rowsOf(counted.sections));
    change(counted.sections.map((s) => ({ ...s, rows: [...s.rows] })));
  };
  // Open, then not used, then a wheelchair space, then open again.
  const tap = (s) => {
    const off = (room.off || []).filter((x) => x !== s.id);
    const wheel = (room.wheel || []).filter((x) => x !== s.id);
    if (s.state === 'off') wheel.push(s.id);
    else if (!s.wheel) off.push(s.id);
    onRoom({ ...room, off, wheel });
  };
  return (
    <fieldset className="min-w-0 border border-[#5A5751] p-3 my-3" data-testid="movie-room">
      <legend className="px-1 text-base font-bold text-[#1A1815]">The room: {all} seats</legend>
      {most && (
        <p role={all > most ? 'alert' : undefined} className="text-base font-semibold text-[#1A1815] mb-2">
          {all > most
            ? `The sign on the wall allows ${most} people in this room, balcony included. Take out ${all - most} seats.`
            : `The sign on the wall allows ${most} people in this room, balcony included.`}
        </p>
      )}
      {all > 0 && <SeatMap room={room} onTap={tap} office />}
      {all > 0 && <p className="text-sm text-[#1A1815] my-2">Tap a seat once if it is not used. Tap it again to make it a wheelchair space.</p>}
      {usual.length > 0 && usual.length < 8 && (
        <label className={LABEL}>
          Extra chairs brought in, if any
          <input className={FIELD} inputMode="numeric" value={extra} placeholder="0" onChange={bring} />
        </label>
      )}
      <details open={usual.length ? undefined : true}>
        <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815]">
          {usual.length ? 'Change the usual chairs' : 'Set the chairs once'}
        </summary>
        {counted && <p className="text-base text-[#1A1815] mb-2">{counted.words}</p>}
        {changed && (
          <button type="button" className={`${BTN} focus:outline`} onClick={putBack}>
            Put the counted chairs back
          </button>
        )}
        {usual.map((s, i) => (
          <div key={i} className="border-b border-[#E8E4DC] pb-2 mb-2">
            <label className={LABEL}>
              Name of this part
              <input className={FIELD} value={s.name} maxLength={40} onChange={(e) => set(i, { name: e.target.value })} />
            </label>
            <label className={LABEL}>
              Seats in each row, front to back
              <input className={FIELD} inputMode="text" value={text[i] ?? ''} placeholder="10, 10, 12" onChange={(e) => write(i, e.target.value)} />
            </label>
          </div>
        ))}
        {usual.length < (extraChairs(room) ? 7 : 8) && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm font-semibold text-[#1A1815] w-24">
              Rows
              <input className={FIELD} inputMode="numeric" value={rows} onChange={(e) => setRows(e.target.value)} />
            </label>
            <label className="text-sm font-semibold text-[#1A1815] w-28">
              Seats in a row
              <input className={FIELD} inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} />
            </label>
            <button type="button" className={BTN} onClick={add}>
              Add this part of the room
            </button>
          </div>
        )}
      </details>
    </fieldset>
  );
}

/** What else is happening that day, and in the weeks around it, so a night is never put on top of something. */
function DayPlan({ n, held, church, onDay, read }) {
  const weekly = weeklyServices(church);
  const announced = useMemo(() => announcedBy(church), [church]);
  const things = useMemo(() => heldThings(held, spaceWords), [held]);
  const today = churchDayAndTime(Date.now()).day;
  const night = { id: n.id, starts: n.day ? churchTime(n.day, n.time) : null, minutes: n.minutes, space: n.space };
  const usual = (day) =>
    servicesOnDate(weekly, day).filter((s) => !(held || []).some((h) => h.kind === 'service' && churchDayAndTime(h.starts).day === day));
  const rows = n.day ? dayBeside(held, n.day, night) : [];
  const clash = rows.some((r) => r.clash);
  const from = n.day && n.day > today ? addDays(n.day, -7) : today;
  const days = Array.from({ length: 35 }, (_, i) => addDays(from, i)).filter((d) => d >= today);
  return (
    <div className="border border-[#5A5751] p-3 my-3" data-testid="day-plan">
      <p className="text-base font-bold text-[#1A1815]">{n.day ? `Also on ${longDate(n.day)}` : 'Pick a day to see what else is on it'}</p>
      {!held && <p className="text-base text-[#1A1815]">We could not read the calendar yet. The church’s records check again when you open the night.</p>}
      {rows.map((r) => (
        <p key={r.id} className="text-base text-[#1A1815]">
          {r.words} · {spaceWords(r.space) || 'the whole building'}
          {r.clash && <strong> The same room at the same time.</strong>}
        </p>
      ))}
      {n.day &&
        usual(n.day).map((s) => (
          <p key={s.id} className="text-base text-[#1A1815]">
            {s.time} · {s.name} (every week) · check which room it is in
          </p>
        ))}
      {n.day && held && !rows.length && !usual(n.day).length && <p className="text-base text-[#1A1815]">Nothing else is written down for that day.</p>}
      {n.day && held && rows.length > 0 && !clash && <p className="text-base font-semibold text-[#1A1815]">Nothing is in that room at that time.</p>}
      <PickDay day={n.day} today={today} clock={churchDayAndTime(Date.now()).time} onDay={onDay} services={weekly} announced={announced} held={things} read={read}>
        <ul>
          {days.map((d) => {
            const on = [...dayBeside(held, d, { ...night, starts: null }).map((r) => r.words), ...usual(d).map((s) => `${s.time} · ${s.name}`)];
            return (
              <li key={d} className="flex flex-wrap items-center gap-2 border-t border-[#E8E4DC] py-1 text-base text-[#1A1815]">
                <button type="button" aria-pressed={d === n.day} className={`${d === n.day ? ON : BTN} focus:outline`} onClick={() => onDay(d)}>
                  {longDate(d)}
                </button>
                <span className="flex-1 min-w-[160px]">{on.length ? on.join('; ') : 'Open'}</span>
              </li>
            );
          })}
        </ul>
      </PickDay>
    </div>
  );
}

function NightForm({ start, causes, held, church, read, lastRoom, onCause, onSave, onClose }) {
  const at = start.starts_at ? churchDayAndTime(start.starts_at) : { day: '', time: '19:00' };
  // A night saved before its chairs were set opens with the chairs that are there.
  const room = start.room?.sections?.length ? start.room : lastRoom(start.space || 'north-sanctuary');
  const [n, setN] = useState({ ...start, room, space: start.space || 'north-sanctuary', day: at.day, time: at.time, gift: String((start.min_cents ?? 500) / 100) });
  const [cause, setCause] = useState({ name: '', why: '', goal: '' });
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setN((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const perm = PERMISSIONS.find((p) => p.key === n.permission);
  const save = async (status) => {
    const starts = churchTime(n.day, n.time);
    const min = readMoney(n.gift);
    if (!n.title?.trim() || !starts || min === null) return setSaid('Please give the movie, the day, the time and the gift for a seat.');
    const most = MOST_PEOPLE[n.space];
    if (status === 'open' && most && countRoom(n.room).all > most) return setSaid(`That is more seats than the ${most} people the sign on the wall allows.`);
    setBusy(true);
    const r = await onSave({
      ...(n.id ? { id: n.id } : {}),
      title: n.title.trim(),
      about: n.about || '',
      starts_at: starts,
      place: spaceWords(n.space),
      space: n.space,
      minutes: Math.min(600, Math.max(30, Number(n.minutes) || 180)),
      room: n.room,
      min_cents: min,
      hold_hours: Math.min(168, Math.max(1, Number(n.hold_hours) || 24)),
      cause_id: n.cause_id || null,
      permission: n.permission || null,
      permission_note: n.permission_note || '',
      show_title: !!n.show_title,
      status,
    });
    setBusy(false);
    if (!r.ok) setSaid(plainWhy(r.why));
  };
  const newCause = async () => {
    const goal = cause.goal.trim() ? readMoney(cause.goal) : null;
    if (!cause.name.trim() || (cause.goal.trim() && !goal)) return setSaid('Please name the cause. The goal is an amount, or left empty.');
    const r = await onCause({ name: cause.name.trim(), why: cause.why.trim(), goal_cents: goal });
    if (!r.ok) return setSaid(plainWhy(r.why));
    setCause({ name: '', why: '', goal: '' });
    setSaid('');
    setN((x) => ({ ...x, cause_id: r.data.id }));
  };
  // Each building has its own seats: another room brings the rows it had last time.
  const pickSpace = (e) => {
    const space = e.target.value;
    setN((x) => ({ ...x, space, room: lastRoom(space) }));
  };
  return (
    <div className={`${CARD} mt-3`} data-testid="movie-form">
      <label className={LABEL}>
        The movie
        <input className={FIELD} value={n.title || ''} maxLength={160} onChange={set('title')} />
      </label>
      <div className="flex flex-wrap gap-2">
        <label className="text-sm font-semibold text-[#1A1815] flex-1 min-w-[150px]">
          Day
          <input type="date" className={FIELD} value={n.day} onChange={set('day')} />
        </label>
        <label className="text-sm font-semibold text-[#1A1815] flex-1 min-w-[130px]">
          Time
          <input type="time" className={FIELD} value={n.time} onChange={set('time')} />
        </label>
      </div>
      <label className={LABEL}>
        Where
        <select className={FIELD} value={n.space} onChange={pickSpace}>
          {SPACES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.words}
            </option>
          ))}
        </select>
      </label>
      <label className={LABEL}>
        How many minutes the room is needed, with setting up and cleaning
        <input className={FIELD} inputMode="numeric" value={n.minutes} onChange={set('minutes')} />
      </label>
      <RoomRows key={n.space} counted={COUNTED[n.space]} most={MOST_PEOPLE[n.space]} room={n.room} onRoom={(room) => setN((x) => ({ ...x, room }))} />
      <DayPlan n={n} held={held} church={church} read={read} onDay={(day) => setN((x) => ({ ...x, day }))} />
      <label className={LABEL}>
        What people should know
        <textarea className={FIELD} rows={3} value={n.about || ''} maxLength={1200} onChange={set('about')} />
      </label>
      <label className={LABEL}>
        Smallest gift for a seat, in dollars (0 makes seats free)
        <input className={FIELD} inputMode="decimal" value={n.gift} onChange={set('gift')} />
      </label>
      <label className={LABEL}>
        Hours a seat waits for the gift
        <input className={FIELD} inputMode="numeric" value={n.hold_hours ?? 24} onChange={set('hold_hours')} />
      </label>
      <label className={LABEL}>
        What the gifts are for
        <select className={FIELD} value={n.cause_id || ''} onChange={set('cause_id')}>
          <option value="">Choose</option>
          {causes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <details className="my-2">
        <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815]">Add a new cause</summary>
        <label className={LABEL}>
          Its name
          <input className={FIELD} value={cause.name} maxLength={120} onChange={(e) => setCause({ ...cause, name: e.target.value })} />
        </label>
        <label className={LABEL}>
          Why it matters
          <input className={FIELD} value={cause.why} maxLength={600} onChange={(e) => setCause({ ...cause, why: e.target.value })} />
        </label>
        <label className={LABEL}>
          Goal in dollars, if there is one
          <input className={FIELD} inputMode="decimal" value={cause.goal} onChange={(e) => setCause({ ...cause, goal: e.target.value })} />
        </label>
        <button type="button" className={BTN} onClick={newCause}>
          Add this cause
        </button>
      </details>
      <label className={LABEL}>
        Who gave permission to show it
        <select className={FIELD} value={n.permission || ''} onChange={set('permission')}>
          <option value="">Choose</option>
          {PERMISSIONS.map((p) => (
            <option key={p.key} value={p.key}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <p className="text-sm text-[#1A1815]">
        {perm
          ? perm.note
          : 'Buying or renting a movie, or paying for streaming, does not cover showing it to a room of people. It cannot open until this is filled in.'}
      </p>
      <label className={LABEL}>
        The license number, or where the permission is kept
        <input className={FIELD} value={n.permission_note || ''} maxLength={400} onChange={set('permission_note')} />
      </label>
      <label className="flex items-center gap-3 min-h-[44px] text-base text-[#1A1815]">
        <input type="checkbox" className="w-6 h-6 accent-[#1A1815]" checked={!!n.show_title} onChange={set('show_title')} />
        The permission lets us name the movie to the public
      </label>
      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" className={MAIN} disabled={busy} onClick={() => save('open')}>
          {n.status === 'open' ? 'Save' : 'Open it for seats'}
        </button>
        {(!n.status || n.status === 'draft') && (
          <button type="button" className={BTN} disabled={busy} onClick={() => save('draft')}>
            Save, not open yet
          </button>
        )}
        <button type="button" className={BTN} onClick={onClose}>
          Close
        </button>
      </div>
      {said && (
        <p role="alert" className="text-base font-semibold text-[#1A1815] mt-2">
          {said}
        </p>
      )}
    </div>
  );
}

function WhoIsComing({ night, isOffice, api, onChanged }) {
  const [rows, setRows] = useState(null);
  const [said, setSaid] = useState('');
  const [find, setFind] = useState('');
  const [came, setCame] = useState({});
  const [sure, setSure] = useState('');
  const load = useCallback(async () => {
    const r = await api.whoIsComing(night.id);
    if (r.ok) setRows(r.data || []);
    else setSaid(plainWhy(''));
  }, [api, night.id]);
  useEffect(() => {
    load();
  }, [load]);
  const mark = async (row, what, cents) => {
    const r = await api.markHold(row.id, what, cents);
    setSure('');
    setSaid(r.ok ? '' : plainWhy(r.why));
    await load();
    onChanged();
  };
  if (!rows) return <p className="text-base text-[#1A1815]">{said || 'One moment'}</p>;
  const q = find.trim().toLowerCase();
  const seen = rows.filter((r) => !q || `${r.name} ${r.code} ${r.reach}`.toLowerCase().includes(q));
  const held = rows.reduce((n, r) => n + r.seats.length, 0);
  const free = rows.filter((r) => !r.seats.length).reduce((n, r) => n + r.people, 0);
  const got = rows.reduce((n, r) => n + (r.got_cents || 0), 0);
  const most = MOST_PEOPLE[night.space];
  return (
    <div data-testid="who-is-coming" className="mt-2">
      <p className="text-base text-[#1A1815]">
        {held} seats held, {free} more coming for an open seat, {rows.filter((r) => r.came_at).reduce((n, r) => n + r.people, 0)} here.
        {isOffice ? ` ${money(got)} received.` : ''}
        {most ? ` ${held + free} of the ${most} people the room may hold.` : ''}
        {most && held + free > most && <strong> That is too many for the room.</strong>}
      </p>
      <label className={LABEL}>
        Find a name or code
        <input className={FIELD} value={find} onChange={(e) => setFind(e.target.value)} />
      </label>
      {said && (
        <p role="alert" className="text-base font-semibold text-[#1A1815]">
          {said}
        </p>
      )}
      <ul>
        {seen.map((r) => (
          <li key={r.id} className="border-t border-[#E8E4DC] py-3 text-base text-[#1A1815]">
            <strong>{r.name}</strong> · {r.code} · {r.reach}
            <div>{r.seats.length ? r.seats.map((s) => seatWords(night.room, s)).join('; ') : `${r.people} coming, any open seat`}</div>
            {r.seats.length > 0 && night.min_cents > 0 && (
              <div>
                {r.got
                  ? `Gift received${isOffice ? `: ${money(r.got_cents)}` : ''}`
                  : `Waiting on the gift${isOffice ? ` of ${money(r.gift_cents)}` : ''}${r.until ? `, until ${nightWords(r.until)}` : ''}`}
              </div>
            )}
            <div className="flex flex-wrap items-end gap-2 mt-1">
              <button
                type="button"
                aria-pressed={!!r.came_at}
                className={`${r.came_at ? ON : BTN} focus:outline`}
                onClick={() => mark(r, r.came_at ? 'not_here' : 'came')}
              >
                {r.came_at ? 'Here' : 'They are here'}
              </button>
              {isOffice && !r.got && (
                <>
                  <label className="text-sm font-semibold w-28">
                    Gift came
                    <input
                      className={FIELD}
                      inputMode="decimal"
                      value={came[r.id] ?? (r.gift_cents ? String(r.gift_cents / 100) : '')}
                      onChange={(e) => setCame({ ...came, [r.id]: e.target.value })}
                    />
                  </label>
                  <button
                    type="button"
                    className={BTN}
                    onClick={() => {
                      const c = readMoney(came[r.id] ?? (r.gift_cents ? String(r.gift_cents / 100) : ''));
                      if (!c) setSaid('How much came?');
                      else mark(r, 'got', c);
                    }}
                  >
                    Mark it received
                  </button>
                </>
              )}
              {(!r.got || isOffice) &&
                (sure === r.id ? (
                  <button type="button" className={ON} onClick={() => mark(r, 'let_go')}>
                    Yes, open these seats again
                  </button>
                ) : (
                  <button type="button" className={BTN} onClick={() => setSure(r.id)}>
                    Let it go
                  </button>
                ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MovieOffice({ isOffice = false, church = null, onChanged = () => {}, api = LIVE }) {
  const [instance, setInstance] = useState(null);
  const [nights, setNights] = useState(null);
  const [causes, setCauses] = useState([]);
  const [form, setForm] = useState(null);
  const [held, setHeld] = useState(null);
  const [list, setList] = useState('');
  const [sure, setSure] = useState('');
  const [said, setSaid] = useState('');
  const load = useCallback(async () => {
    const i = await api.church();
    if (!i) return setSaid('We could not reach the church’s records. Please try again.');
    setInstance(i);
    const [a, b] = await Promise.all([api.nightsWeKeep(i), api.causesWeKeep(i)]);
    if (a.ok) setNights(a.data || []);
    if (b.ok) setCauses(b.data || []);
    const today = churchDayAndTime(Date.now()).day;
    const h = await api.roomsHeld(i, today, addDays(today, 400));
    setHeld(h.ok ? h.data || [] : null);
    setSaid(a.ok && b.ok ? '' : 'We could not read the movie nights. Please try again.');
  }, [api]);
  useEffect(() => {
    load();
  }, [load]);
  const lastRoom = (space) => 
    roomAsItIs(space, (nights || []).find((n) => (n.space || 'north-sanctuary') === space && n.room?.sections?.length)?.room);
  const save = async (n) => {
    const r = await api.saveNight(instance, n);
    if (r.ok) {
      setForm(null);
      await load();
      onChanged();
    }
    return r;
  };
  const status = async (n, to) => {
    const r = await api.saveNight(instance, { id: n.id, status: to });
    setSure('');
    setSaid(r.ok ? '' : plainWhy(r.why));
    await load();
    onChanged();
  };
  const cause = async (c) => {
    const r = await api.addCause(instance, c);
    if (r.ok) setCauses((x) => [r.data, ...x]);
    return r;
  };
  return (
    <section className="mt-8 border-t-4 border-[#1A1815] pt-4" aria-label="Running movie night" data-testid="movie-office">
      <h3 className="text-xl font-bold text-[#1A1815]">Running movie night</h3>
      <p className="text-base text-[#1A1815]">Only people the church gave this to see this part.</p>
      {said && (
        <p role="alert" className="text-base font-semibold text-[#1A1815]">
          {said}
        </p>
      )}
      {!form && nights && (
        // The same chairs every week (DR-2625).
        <button
          type="button"
          className={`${MAIN} my-3`}
          onClick={() => setForm({ space: 'north-sanctuary', minutes: 180, room: lastRoom('north-sanctuary'), min_cents: 500, hold_hours: 24 })}
        >
          Plan a movie night
        </button>
      )}
      {form && (
        <NightForm
          key={form.id || 'new'}
          start={form}
          causes={causes}
          held={held}
          church={church}
          read={api.readCalendar}
          lastRoom={lastRoom}
          onCause={cause}
          onSave={save}
          onClose={() => setForm(null)}
        />
      )}
      {(nights || []).map((n) => (
        <div key={n.id} className={`${CARD} mt-3`}>
          <p className="text-base text-[#1A1815]">
            <strong>{n.title}</strong> · {nightWords(n.starts_at)} · {STATUS[n.status]}
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            <button
              type="button"
              aria-expanded={list === n.id}
              className={`${list === n.id ? ON : BTN} focus:outline`}
              onClick={() => setList(list === n.id ? '' : n.id)}
            >
              Who is coming
            </button>
            <button type="button" className={BTN} onClick={() => setForm(n)}>
              Change it
            </button>
            {n.status === 'open' && (
              <>
                <button type="button" className={BTN} onClick={() => status(n, 'over')}>
                  It is over
                </button>
                {sure === n.id ? (
                  <button type="button" className={ON} onClick={() => status(n, 'called_off')}>
                    Yes, call it off
                  </button>
                ) : (
                  <button type="button" className={BTN} onClick={() => setSure(n.id)}>
                    Call it off
                  </button>
                )}
              </>
            )}
          </div>
          {list === n.id && <WhoIsComing night={n} isOffice={isOffice} api={api} onChanged={onChanged} />}
        </div>
      ))}
    </section>
  );
}
