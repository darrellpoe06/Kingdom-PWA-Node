// Who somebody is, as much as they want to say. Only a first name is needed.
import React, { useState } from 'react';
import { STAYING } from '../../lib/clothes-ministry.js';
import { BTN, FIELD, MAIN } from '../wall/wall-look.js';

export const LABEL = 'block text-sm font-semibold text-[#1A1815]';
const EMPTY = { first_name: '', last_name: '', reach: '', staying: 'unknown', place: '', how_known: '', sizes: '' };

export default function PersonForm({ person, start = '', saveWords, onSave, onCancel }) {
  const [p, setP] = useState(() => {
    if (person) return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, person[k]]));
    const [first, ...rest] = start.trim().split(/\s+/);
    return { ...EMPTY, first_name: first || '', last_name: rest.join(' ') };
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setP((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    await onSave(Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.trim()])));
    setBusy(false);
  };
  const box = (k, words, max, hint) => (
    <label className={LABEL}>
      {words}
      <input className={`${FIELD} focus:outline`} value={p[k]} maxLength={max} placeholder={hint} autoComplete="off" onChange={set(k)} />
    </label>
  );
  return (
    <form className="space-y-3" onSubmit={save}>
      <p className="text-base text-[#1A1815]">Only a first name is needed. Leave out anything they would rather not say.</p>
      {box('first_name', 'First name', 80)}
      {box('last_name', 'Last name', 80)}
      <label className={LABEL}>
        Where they are staying
        <select className={`${FIELD} focus:outline`} value={p.staying} onChange={set('staying')}>
          {Object.entries(STAYING).map(([k, w]) => (
            <option key={k} value={k}>
              {w}
            </option>
          ))}
        </select>
      </label>
      {box('place', 'Which shelter, group or part of town', 160)}
      {box('how_known', 'How we know them', 300, 'Who brought them, or where we met')}
      {box('reach', 'A way to reach them, if there is one', 160, 'A phone, an email, or somebody who sees them')}
      {box('sizes', 'Sizes they wear', 160, 'Shirt L, pants 34 by 32, shoe 10')}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || !p.first_name.trim()}>
          {busy ? 'Saving…' : saveWords}
        </button>
        <button type="button" className={`${BTN} focus:outline`} onClick={onCancel}>
          Not now
        </button>
      </div>
    </form>
  );
}
