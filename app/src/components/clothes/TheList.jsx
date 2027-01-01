// The ministry changes its own list: what comes in, and the sizes (DR-2639).
import React, { useCallback, useEffect, useState } from 'react';
import * as list from '../../lib/clothes-choices.js';
import { BTN, CARD, FIELD, MAIN } from '../wall/wall-look.js';
import { Swatch } from './ColorTaps.jsx';
import { LABEL } from './PersonForm.jsx';

const WHY = {
  moved: 'Somebody else changed the list while you were looking. This is theirs now. Make your change again.',
  'not-yours': 'Only whoever runs the clothes ministry and the church office can change the list.',
  offline: 'That did not save. The list is as it was. Please try again.',
};
const pick = (all) =>
  Object.entries(all).map(([k, w]) => (
    <option key={k} value={k}>
      {w}
    </option>
  ));

export default function TheList({ io = list }) {
  const [had, setHad] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [what, setWhat] = useState('');
  const [sized, setSized] = useState('clothes');
  const [look, setLook] = useState({ s: 'clothes', k: 'men' });
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [sure, setSure] = useState(''); // the one being asked about
  const read = useCallback(async () => {
    const r = await io.loadChoices();
    setHad(r);
    return r;
  }, [io]);
  useEffect(() => {
    read();
  }, [read]);
  /** Every change is saved as it is made. */
  const keep = async (choices, words) => {
    if (choices === had.choices) return setSaid('That one is already on the list.');
    setBusy(true);
    const r = await io.keepChoices({ church: had.church, choices, at: had.at });
    setBusy(false);
    if (r.ok) setHad({ ...had, choices, at: r.at });
    else if (r.why === 'moved') await read();
    return setSaid(r.ok ? words : WHY[r.why] || WHY.offline);
  };
  if (!had) return <p className={`${CARD} text-base`}>Opening the list…</p>;
  if (!had.ok)
    return (
      <div className={CARD}>
        <p className="text-base mb-2">We could not open your list just now.</p>
        <button type="button" className={`${BTN} focus:outline`} onClick={read}>
          Try again
        </button>
      </div>
    );
  const c = had.choices;
  const key = `${look.s}.${look.k}`;
  const add = async (e) => {
    e.preventDefault();
    await keep(list.withThing(c, what, sized), `${what.trim()} is on the list.`);
    setWhat('');
  };
  const addSize = async (e) => {
    e.preventDefault();
    const next = list.withSize(c, key, size);
    await keep(next.sizes[key].length === c.sizes[key].length ? c : next, `${size.trim()} is on the list.`);
    setSize('');
  };
  const addColor = async (e) => {
    e.preventDefault();
    const next = list.withColor(c, color);
    await keep(next.colors.length === c.colors.length ? c : next, `${color.trim()} is on the list.`);
    setColor('');
  };
  const chip = (w, off) => (
    <li key={w}>
      {sure === w ? (
        <span className="flex flex-wrap items-center gap-2 border border-current p-2">
          <span className="text-base">Take {w} off the list?</span>
          <button
            type="button"
            disabled={busy}
            className={`${MAIN} focus:outline`}
            onClick={() => {
              setSure('');
              keep(off, `${w} is off the list. It is kept under Taken off.`);
            }}
          >
            Yes, take it off
          </button>
          <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure('')}>
            Keep it
          </button>
        </span>
      ) : (
        <button type="button" disabled={busy} className={`${BTN} focus:outline`} aria-label={`Take ${w} off the list`} onClick={() => setSure(w)}>
          <Swatch color={w} /> {w} <span aria-hidden="true">×</span>
        </button>
      )}
    </li>
  );
  return (
    <div className="space-y-4" data-testid="clothes-list">
      <p role="status" className={said ? `${CARD} text-base font-semibold` : 'sr-only'}>
        {said}
      </p>
      <form className={`${CARD} space-y-3`} onSubmit={add}>
        <h3 className="text-lg font-bold">What comes in</h3>
        <p className="text-base">
          This is what people tap when they give, and what you tap when something comes in. Tap one to take it off; it asks first, and you can put it back.
        </p>
        <ul className="flex flex-wrap gap-2 list-none p-0">{c.things.map((x) => chip(x.w, list.withoutThing(c, x.w)))}</ul>
        <label className={LABEL}>
          Add to the list
          <input className={`${FIELD} focus:outline`} value={what} maxLength={120} placeholder="Choir robe" onChange={(e) => setWhat(e.target.value)} />
        </label>
        <label className={LABEL}>
          Its sizes go like
          <select className={`${FIELD} focus:outline`} value={sized} onChange={(e) => setSized(e.target.value)}>
            {pick(list.SIZED)}
          </select>
        </label>
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || !what.trim()}>
          Add it
        </button>
      </form>
      <form className={`${CARD} space-y-3`} onSubmit={addColor}>
        <h3 className="text-lg font-bold">Colors</h3>
        <ul className="flex flex-wrap gap-2 list-none p-0">{c.colors.map((x) => chip(x, list.withoutColor(c, x)))}</ul>
        <label className={LABEL}>
          Add a color
          <input className={`${FIELD} focus:outline`} value={color} maxLength={40} placeholder="Teal" onChange={(e) => setColor(e.target.value)} />
        </label>
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || !color.trim()}>
          Add it
        </button>
      </form>
      <form className={`${CARD} space-y-3`} onSubmit={addSize}>
        <h3 className="text-lg font-bold">Sizes</h3>
        <div className="grid grid-cols-2 gap-3">
          <label className={LABEL}>
            For what?
            <select className={`${FIELD} focus:outline`} value={look.s} onChange={(e) => setLook({ ...look, s: e.target.value })}>
              {pick(Object.fromEntries(Object.entries(list.SIZED).filter(([k]) => k !== 'one')))}
            </select>
          </label>
          <label className={LABEL}>
            For whom?
            <select className={`${FIELD} focus:outline`} value={look.k} onChange={(e) => setLook({ ...look, k: e.target.value })}>
              {pick(list.WHOSE)}
            </select>
          </label>
        </div>
        <ul className="flex flex-wrap gap-2 list-none p-0">{c.sizes[key].map((x) => chip(x, list.withoutSize(c, key, x)))}</ul>
        <label className={LABEL}>
          Add a size
          <input className={`${FIELD} focus:outline`} value={size} maxLength={40} placeholder="6XL" onChange={(e) => setSize(e.target.value)} />
        </label>
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || !size.trim()}>
          Add it
        </button>
      </form>
    </div>
  );
}
