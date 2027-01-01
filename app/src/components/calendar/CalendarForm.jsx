// Put something on the calendar, or change it (DR-2618). Who it is for, and who can see it, are asked in plain words.
import React, { useRef, useState } from 'react';
import { REPEATS, whatIsMissing } from '../../lib/live-calendar.js';
import { ministryName, shownMinistries } from '../../lib/church-ministries.js';
import { BTN, FIELD, MAIN } from '../wall/wall-look.js';

const LABEL = 'block text-sm font-semibold text-[#1A1815]';
const blank = (day) => ({ title: '', day, last: '', from: '', to: '', place: '', note: '', area: '', repeats: 'none', until: '', who: 'church' });

/** `places`: where this person may add. `from`: the thing being changed. `area`: another app's own mark on what it adds. */
export default function CalendarForm({ places, day, from = null, area = '', io, onDone, onCancel }) {
  const [inst, setInst] = useState(() => from?.inst || places[0]?.instance || '');
  const spot = places.find((p) => p.instance === inst) || places[0];
  const church = spot?.kind === 'church';
  const areas = church ? (spot.all ? shownMinistries().map((m) => m.id) : spot.areas) : [];
  const [f, setF] = useState(() =>
    from
      ? {
          ...blank(day),
          title: from.title,
          day: from.day,
          last: from.last,
          from: from.clock,
          to: from.clockTo,
          place: from.place,
          note: from.note,
          area: from.area,
          repeats: from.repeats,
          until: from.until,
          who: from.team ? 'team' : from.community ? 'everyone' : 'church',
        }
      : { ...blank(day), area: area || (church && !spot.all && spot.areas.length === 1 ? spot.areas[0] : '') }
  );
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const pressed = useRef(false);
  const set = (k) => (e) => {
    const v = e.target.value;
    setSaid('');
    setF((x) => ({ ...x, [k]: v }));
  };
  const save = async () => {
    const wrong = whatIsMissing(f, { church, all: !!spot?.all });
    if (wrong) return setSaid(wrong);
    if (pressed.current) return undefined; // two quick presses are one
    pressed.current = true;
    setBusy(true);
    const r = await io.saveThing(f, { id: from?.id || null, instance: inst, church });
    pressed.current = false;
    setBusy(false);
    if (!r.ok) return setSaid(r.words);
    return onDone(r.waiting ? `${f.title.trim()} is kept on this phone and goes up when the signal is back.` : `${f.title.trim()} is on the calendar.`, f.day);
  };
  const field = (k, words, more) => (
    <label className={LABEL}>
      {words}
      <input className={`${FIELD} focus:outline font-normal`} value={f[k]} onChange={set(k)} {...more} />
    </label>
  );
  return (
    <form
      className="space-y-3 border-2 border-[#1A1815] bg-white p-4"
      data-testid="calendar-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <h3 className="text-lg font-semibold text-[#1A1815]">
        {from?.id ? `Change ${from.title}` : from ? `Put ${from.title} on the shared calendar` : 'Put something on the calendar'}
      </h3>
      {!from?.id && places.length > 1 && (
        <label className={LABEL}>
          Which calendar?
          <select
            className={`${FIELD} focus:outline font-normal`}
            value={inst}
            onChange={(e) => {
              setInst(e.target.value);
              setF((x) => ({ ...x, area: '', who: 'church' }));
            }}
          >
            {places.map((p) => (
              <option key={p.instance} value={p.instance}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {field('title', 'What is it?', { maxLength: 200, required: true })}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {field('day', 'Which day?', { type: 'date', required: true })}
        {field('last', 'Last day, if it runs longer', { type: 'date', min: f.day })}
        {field('from', 'Starts at', { type: 'time' })}
        {field('to', 'Ends at', { type: 'time' })}
      </div>
      {field('place', 'Where?', { maxLength: 160 })}
      {church && (
        <label className={LABEL}>
          Which ministry?
          <select className={`${FIELD} focus:outline font-normal`} value={f.area} onChange={set('area')}>
            <option value="">{spot.all ? 'The whole church' : 'Choose your ministry'}</option>
            {[...new Set([...areas, ...(f.area ? [f.area] : [])])].map((a) => (
              <option key={a} value={a}>
                {ministryName(a)}
              </option>
            ))}
          </select>
        </label>
      )}
      {church && (
        <fieldset>
          <legend className={LABEL}>Who can see it?</legend>
          {[
            ['everyone', 'The whole community, signed in or not'],
            ['church', 'Everybody in the church'],
            ['team', 'Only this ministry’s own team and the church office'],
          ].map(([k, words]) => (
            <label key={k} className="flex items-center gap-3 min-h-[44px] text-base text-[#1A1815]">
              <input
                type="radio"
                name="calendar-who"
                className="w-5 h-5 focus:outline"
                checked={f.who === k}
                onChange={() => setF((x) => ({ ...x, who: k }))}
              />
              {words}
            </label>
          ))}
        </fieldset>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className={LABEL}>
          Does it repeat?
          <select className={`${FIELD} focus:outline font-normal`} value={f.repeats} onChange={set('repeats')}>
            {Object.entries(REPEATS).map(([k, words]) => (
              <option key={k} value={k}>
                {words}
              </option>
            ))}
          </select>
        </label>
        {f.repeats !== 'none' && field('until', 'Until, if it stops', { type: 'date', min: f.day })}
      </div>
      <label className={LABEL}>
        Anything people should know
        <textarea className={`${FIELD} focus:outline font-normal py-2`} rows={3} maxLength={2000} value={f.note} onChange={set('note')} />
      </label>
      {said && (
        <p role="alert" className="text-base font-semibold text-[#8C2F2F]">
          {said}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className={`${BTN} focus:outline min-h-[52px]`} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
