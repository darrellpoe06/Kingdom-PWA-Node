// Who serves when, on every team (DR-2606). Darrell 2026-12-31: "if you did the bus, you'd be done by a certain time. You can actually do
// certain other things in another ministry... help people stack ministries that they want to be involved in."
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { churchDateKey } from '../../lib/home-week.js';
import {
  WHY,
  byDay,
  couldAlso,
  dayWords,
  dropTime,
  hoursOf,
  loadServing,
  myDays,
  planTime,
  putOn,
  sayYesOrNo,
  stillNeeds,
  takeOff,
  whereElse,
} from '../../lib/serving.js';

const RING = 'focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
const BTN = `text-sm px-3 min-h-[44px] border ${RING}`;
const GO = `${BTN} bg-[#1A1815] text-white border-[#1A1815] font-semibold`;
const PLAIN = `${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`;
const FIELD = `w-full min-h-[44px] px-2 border border-[#C9BFA8] text-base bg-white text-[#1A1815] ${RING}`;
const ANSWERS = { yes: '', asked: ' (asked)', no: ' (cannot)' };
const gap = (min) => (min <= 0 ? 'right after' : min < 60 ? `${min} minutes later` : `${Math.floor(min / 60)} hr${min % 60 ? ` ${min % 60} min` : ''} later`);

function PlanTime({ ministries, onDone, onClose }) {
  const [f, setF] = useState({ ministry: ministries[0]?.[0] || '', day: '', from: '', to: '', what: '', needs: 1, weeks: 1 });
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (k, label, type, more = {}) => (
    <label className="block text-sm text-[#1A1815]">
      {label}
      <input type={type} value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} className={`${FIELD} focus:outline`} {...more} />
    </label>
  );
  const save = async (e) => {
    e.preventDefault();
    if (!f.day || !f.from || !f.to) return setSaid('Choose the day, and when it starts and ends.');
    setBusy(true);
    const made = await planTime(f);
    setBusy(false);
    if (!made) return setSaid(WHY['not-saved']);
    return onDone(made);
  };
  return (
    <form onSubmit={save} className="space-y-2 border border-[#C9BFA8] p-3" aria-label="Plan a time">
      <label className="block text-sm text-[#1A1815]">
        Which ministry
        <select value={f.ministry} onChange={(e) => setF((x) => ({ ...x, ministry: e.target.value }))} className={`${FIELD} focus:outline`}>
          {ministries.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {field('what', 'What it is for (front door, nursery, camera 2)', 'text', { maxLength: 120 })}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {field('day', 'Day', 'date', { min: churchDateKey(new Date()) })}
        {field('from', 'Starts', 'time')}
        {field('to', 'Done by', 'time')}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {field('needs', 'How many people', 'number', { min: 1, max: 200 })}
        {field('weeks', 'For how many weeks', 'number', { min: 1, max: 52 })}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={`${GO} focus:outline`}>
          Save this time
        </button>
        <button type="button" onClick={onClose} className={`${PLAIN} focus:outline`}>
          Cancel
        </button>
      </div>
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
    </form>
  );
}

/** `nameOf(id)`: a ministry's name. `teams`: { id: [people] }. `plans`: [[id, name]] the ministries this person may plan for. */
/** `only`: one ministry's own space shows its own times, open. A person's own day is still their whole day. */
export default function ServingBoard({ nameOf, teams = null, plans = [], only = null }) {
  const [rows, setRows] = useState(null);
  const [all, setAll] = useState(Boolean(only));
  const [planning, setPlanning] = useState(false);
  const [said, setSaid] = useState('');
  const [clash, setClash] = useState(null); // { time, who, name, clash: [...] }
  const [busy, setBusy] = useState(false);
  const read = useCallback(() => loadServing().then((r) => r && setRows(r)), []);
  useEffect(() => {
    read();
    const back = () => document.visibilityState === 'visible' && read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [read]);
  const mine = useMemo(() => myDays(rows || []), [rows]);
  const open = useMemo(() => couldAlso(rows || []).filter((s) => !only || only.includes(s.ministry)), [rows, only]);
  const times = (rows || []).filter((s) => !only || only.includes(s.ministry));
  if (!rows) return null;
  if (!times.length && !plans.length && !(rows.length && !only)) return null;

  const run = async (work, good = '') => {
    setBusy(true);
    const ok = await work();
    setBusy(false);
    setSaid(ok ? good : WHY['not-saved']);
    if (ok) await read();
  };
  const put = async (time, who = null, name = '', anyway = false) => {
    setBusy(true);
    const r = await putOn(time.id, who, anyway);
    setBusy(false);
    setClash(r.clash ? { time, who, name, clash: r.clash } : null);
    if (r.clash) return setSaid('');
    setSaid(r.ok ? (who ? `${name} is asked.` : 'You are on it.') : WHY[r.why] || WHY['not-saved']);
    return r.ok && read();
  };
  const label = (s) => `${nameOf(s.ministry)}${s.what ? ` · ${s.what}` : ''}`;
  const theClash = clash && (
    <div role="alert" className="space-y-2 border-2 border-[#B85838] p-3">
      <p className="text-base text-[#1A1815]">
        {clash.name || 'You'} {clash.name ? 'is' : 'are'} already {whereElse(clash.clash, nameOf)}. This one is {hoursOf(clash.time)}.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => put(clash.time, clash.who, clash.name, true)} className={`${PLAIN} focus:outline`}>
          Put {clash.name || 'me'} on it anyway
        </button>
        <button type="button" onClick={() => setClash(null)} className={`${GO} focus:outline`}>
          Leave it
        </button>
      </div>
    </div>
  );

  return (
    <section aria-labelledby="serving-h" className="space-y-3 border border-[#E8E4DC] bg-white p-3" data-testid="serving-board">
      <h3 id="serving-h" className="text-base font-semibold text-[#1A1815]">
        Who serves when
      </h3>
      {theClash}
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
      {mine.length > 0 && (
        <div className="space-y-2" data-testid="my-serving">
          <h4 className="text-sm font-semibold text-[#1A1815]">Where you are</h4>
          {mine.map(({ day, stops }) => (
            <div key={day}>
              <p className="text-sm text-[#5A5751]">{dayWords(day)}</p>
              <ol className="border-l-2 border-[#C9BFA8] pl-3 space-y-2">
                {stops.map((s) => (
                  <li key={s.id} className="text-base text-[#1A1815]">
                    {s.free !== null && <span className="block text-sm text-[#5A5751]">{s.clashes ? 'At the same time' : gap(s.free)}</span>}
                    <b>{hoursOf(s)}</b> {label(s)}
                    {s.me.id && (
                      <span className="flex flex-wrap gap-2 pt-1">
                        {s.me.answer === 'asked' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => run(() => sayYesOrNo(s.me.id, 'yes'), 'Thank you. You are on it.')}
                            className={`${GO} focus:outline`}
                          >
                            Yes, I will be there
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => run(() => sayYesOrNo(s.me.id, 'no', s.id), 'Your team can see you cannot.')}
                          className={`${PLAIN} focus:outline`}
                        >
                          I cannot
                        </button>
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
      {open.length > 0 && (
        <div className="space-y-1" data-testid="could-also">
          <h4 className="text-sm font-semibold text-[#1A1815]">Open places that fit your day</h4>
          <ul className="space-y-1">
            {open.slice(0, 4).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-2 text-base text-[#1A1815]">
                <span className="flex-1 min-w-[12rem]">
                  {dayWords(byDay([s])[0][0])}, {hoursOf(s)} · {label(s)}
                </span>
                <button type="button" disabled={busy} onClick={() => put(s)} aria-label={`I can serve: ${label(s)}`} className={`${GO} focus:outline`}>
                  I can serve
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {rows.length > 0 && !only && (
          <button type="button" aria-expanded={all} onClick={() => setAll((x) => !x)} className={`${PLAIN} focus:outline`}>
            {all ? 'Hide everybody’s times' : 'Everybody’s times'}
          </button>
        )}
        {plans.length > 0 && !planning && (
          <button type="button" onClick={() => setPlanning(true)} className={`${PLAIN} focus:outline`}>
            Plan a time
          </button>
        )}
      </div>
      {planning && (
        <PlanTime
          ministries={plans}
          onClose={() => setPlanning(false)}
          onDone={(n) => (setPlanning(false), setAll(true), setSaid(n > 1 ? `Saved for ${n} weeks.` : 'Saved.'), read())}
        />
      )}
      {all &&
        byDay(times).map(([day, list]) => (
          <div key={day} className="space-y-2">
            <h4 className="text-sm font-semibold text-[#1A1815]">{dayWords(day)}</h4>
            <ul className="divide-y divide-[#E8E4DC] border border-[#E8E4DC]">
              {list.map((s) => {
                const left = stillNeeds(s);
                const team = (teams?.[s.ministry] || []).filter((p) => !s.people.some((x) => x.name === p.name && x.answer !== 'no'));
                return (
                  <li key={s.id} className="p-2 space-y-1 text-base text-[#1A1815]">
                    <p>
                      <b>{hoursOf(s)}</b> {label(s)}
                    </p>
                    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                      {s.people.map((p) => (
                        <li key={p.id || p.name} className="inline-flex items-center">
                          {p.name}
                          {ANSWERS[p.answer]}
                          {s.runs && p.id && (
                            <button
                              type="button"
                              disabled={busy}
                              aria-label={`Take ${p.name} off`}
                              onClick={() => run(() => takeOff(p.id), `${p.name} is off.`)}
                              className={`min-w-[44px] min-h-[44px] ${RING}`}
                            >
                              ✕
                            </button>
                          )}
                        </li>
                      ))}
                      {left > 0 && <li className="text-[#5A5751] self-center">{left === 1 ? 'Needs 1 more' : `Needs ${left} more`}</li>}
                    </ul>
                    {s.runs && (
                      <div className="flex flex-wrap gap-2">
                        {team.length > 0 && (
                          <select
                            value=""
                            disabled={busy}
                            aria-label={`Put somebody on ${label(s)}`}
                            onChange={(e) => {
                              const p = team.find((x) => x.id === e.target.value);
                              if (p) put(s, p.id, p.name);
                            }}
                            className={`${FIELD} max-w-[16rem] focus:outline`}
                          >
                            <option value="">Put somebody on</option>
                            {team.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => run(() => dropTime(s.id), 'That time is called off. Whoever was on it is told.')}
                          className={`${PLAIN} focus:outline`}
                        >
                          Take this time away
                        </button>
                        {s.series && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => run(() => dropTime(s.id, true), 'This one and the later ones are called off. Whoever was on them is told.')}
                            className={`${PLAIN} focus:outline`}
                          >
                            Take away every week after, too
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
    </section>
  );
}
