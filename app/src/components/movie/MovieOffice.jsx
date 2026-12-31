// Running a movie night (DR-2583): the cause, the room, who gave permission to show it, who is coming, and the gifts that came.
import React, { useCallback, useEffect, useState } from 'react';
import { churchInstanceId } from '../../lib/church-instance.js';
import {
  PERMISSIONS,
  addCause,
  causesWeKeep,
  churchDayAndTime,
  churchTime,
  countRoom,
  markHold,
  money,
  nightWords,
  nightsWeKeep,
  plainWhy,
  readMoney,
  readRows,
  saveNight,
  seatWords,
  whoIsComing,
} from '../../lib/movie-night.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import SeatMap from './SeatMap.jsx';

const LIVE = { church: churchInstanceId, nightsWeKeep, causesWeKeep, addCause, saveNight, whoIsComing, markHold };
const LABEL = 'block text-sm font-semibold text-[#1A1815] my-2';
const STATUS = { draft: 'Not open yet', open: 'Open', called_off: 'Called off', over: 'Over' };

function RoomRows({ room, onRoom }) {
  const [text, setText] = useState(() => (room.sections || []).map((s) => (s.rows || []).join(', ')));
  const [rows, setRows] = useState('');
  const [seats, setSeats] = useState('');
  const set = (i, change) => onRoom({ ...room, sections: room.sections.map((s, k) => (k === i ? { ...s, ...change } : s)) });
  const write = (i, value) => {
    setText((t) => t.map((x, k) => (k === i ? value : x)));
    set(i, { rows: readRows(value) });
  };
  const add = () => {
    const n = Math.min(60, Number(rows) || 0);
    const k = Math.min(60, Number(seats) || 0);
    const made = n > 0 && k > 0 ? Array(n).fill(k) : [];
    setText((t) => [...t, made.join(', ')]);
    onRoom({
      ...room,
      sections: [
        ...(room.sections || []),
        { name: ['Left', 'Right', 'Middle'][room.sections?.length || 0] || `Part ${(room.sections?.length || 0) + 1}`, rows: made },
      ],
    });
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
    <fieldset className="min-w-0 border border-[#5A5751] p-3 my-3">
      <legend className="px-1 text-base font-bold text-[#1A1815]">The room: {countRoom(room).all} seats</legend>
      {(room.sections || []).map((s, i) => (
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
      {(room.sections || []).length < 8 && (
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
      {countRoom(room).all > 0 && (
        <div className="mt-3">
          <p className="text-sm text-[#1A1815] mb-2">Tap a seat once if it is not used, such as the sound booth. Tap it again to make it a wheelchair space.</p>
          <SeatMap room={room} onTap={tap} office />
        </div>
      )}
    </fieldset>
  );
}

function NightForm({ start, causes, onCause, onSave, onClose }) {
  const at = start.starts_at ? churchDayAndTime(start.starts_at) : { day: '', time: '19:00' };
  const [n, setN] = useState({ ...start, day: at.day, time: at.time, gift: String((start.min_cents ?? 500) / 100) });
  const [cause, setCause] = useState({ name: '', why: '', goal: '' });
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setN((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const perm = PERMISSIONS.find((p) => p.key === n.permission);
  const save = async (status) => {
    const starts = churchTime(n.day, n.time);
    const min = readMoney(n.gift);
    if (!n.title?.trim() || !starts || min === null) return setSaid('Please give the movie, the day, the time and the gift for a seat.');
    setBusy(true);
    const r = await onSave({
      ...(n.id ? { id: n.id } : {}),
      title: n.title.trim(),
      about: n.about || '',
      starts_at: starts,
      place: n.place || '',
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
        <input className={FIELD} value={n.place || ''} maxLength={160} onChange={set('place')} />
      </label>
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
      <RoomRows key={n.id || 'new'} room={n.room} onRoom={(room) => setN((x) => ({ ...x, room }))} />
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
  return (
    <div data-testid="who-is-coming" className="mt-2">
      <p className="text-base text-[#1A1815]">
        {held} seats held, {free} more coming for an open seat, {rows.filter((r) => r.came_at).reduce((n, r) => n + r.people, 0)} here.
        {isOffice ? ` ${money(got)} received.` : ''}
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

export default function MovieOffice({ isOffice = false, onChanged = () => {}, api = LIVE }) {
  const [instance, setInstance] = useState(null);
  const [nights, setNights] = useState(null);
  const [causes, setCauses] = useState([]);
  const [form, setForm] = useState(null);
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
    setSaid(a.ok && b.ok ? '' : 'We could not read the movie nights. Please try again.');
  }, [api]);
  useEffect(() => {
    load();
  }, [load]);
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
        // The room carries over from the last night, so the rows are set once.
        <button
          type="button"
          className={`${MAIN} my-3`}
          onClick={() => setForm({ room: nights[0]?.room || { sections: [] }, place: nights[0]?.place || '', min_cents: 500, hold_hours: 24 })}
        >
          Plan a movie night
        </button>
      )}
      {form && <NightForm key={form.id || 'new'} start={form} causes={causes} onCause={cause} onSave={save} onClose={() => setForm(null)} />}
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
