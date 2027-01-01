// Who somebody is, as much as they want to say. One name is enough, and a nickname is a name (DR-2648).
// Darrell 2027-01-01: "first and last, literally like user account information... some of these people are not going to want to give their first and last
// name... a nickname, that should be okay... some of these people will not have an address... We just want to at least keep the same person."
import React, { useState } from 'react';
import { STAYING, callName, fullName, maybeThem } from '../../lib/clothes-ministry.js';
import { BTN, FIELD, MAIN, ON } from '../wall/wall-look.js';
import Speak from './Speak.jsx';

export const LABEL = 'block text-sm font-semibold text-[#1A1815]';
const EMPTY = {
  first_name: '',
  last_name: '',
  nickname: '',
  phone: '',
  email: '',
  street: '',
  city: '',
  state: '',
  zip: '',
  reach: '',
  staying: 'unknown',
  place: '',
  how_known: '',
  sizes: '',
  needs: '',
};

/** `people` and `onThem`: who is on the list already, so the same person is kept once. */
export default function PersonForm({ person, start = '', saveWords, onSave, onCancel, people = [], onThem }) {
  const [p, setP] = useState(() => {
    if (person) return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, person[k] ?? EMPTY[k]]));
    const [first, ...rest] = start.trim().split(/\s+/);
    return { ...EMPTY, first_name: first || '', last_name: rest.join(' ') };
  });
  const [church, setChurch] = useState(!!person?.from_church);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setP((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    await onSave({ ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.trim()])), from_church: church });
    setBusy(false);
  };
  const box = (k, words, max, hint, more = {}) => (
    <label className={LABEL}>
      {words}
      <input className={`${FIELD} focus:outline`} value={p[k]} maxLength={max} placeholder={hint} autoComplete="off" onChange={set(k)} {...more} />
    </label>
  );
  const same = person || !onThem ? [] : maybeThem(people, p).slice(0, 5);
  return (
    <form className="space-y-3" onSubmit={save}>
      <p className="text-base text-[#1A1815]">One name is enough, and a nickname is fine. Leave out anything they would rather not say, or do not have.</p>
      {box('first_name', 'First name', 80)}
      {box('last_name', 'Last name', 80)}
      {box('nickname', 'Nickname, or what they go by', 80)}
      {same.length > 0 && (
        <div className="border-2 border-[#1A1815] p-3 space-y-2" data-testid="same-person">
          <p className="text-base font-semibold">Is it one of these? Tap them, so we keep the same person.</p>
          {same.map((x) => (
            <button key={x.id} type="button" className={`${BTN} w-full py-2 text-left focus:outline`} onClick={() => onThem(x.id)}>
              <span className="block text-base font-bold">{fullName(x)}</span>
              <span className="block font-normal">
                {[x.place, x.phone || x.reach, x.how_known].filter(Boolean).join(' · ') || `Nothing else is written about ${callName(x)}`}
              </span>
            </button>
          ))}
        </div>
      )}
      <div role="group" aria-label="Are they part of our church?" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!church} className={`${church ? BTN : ON} focus:outline`} onClick={() => setChurch(false)}>
          From the community
        </button>
        <button type="button" aria-pressed={church} className={`${church ? ON : BTN} focus:outline`} onClick={() => setChurch(true)}>
          From our church
        </button>
      </div>
      {box('phone', 'Phone', 40, '', { type: 'tel', inputMode: 'tel' })}
      {box('email', 'Email', 160, '', { type: 'email', inputMode: 'email' })}
      {box('street', 'Street address', 160)}
      <div className="grid grid-cols-3 gap-3">
        {box('city', 'City', 80)}
        {box('state', 'State', 40)}
        {box('zip', 'ZIP', 12, '', { inputMode: 'numeric' })}
      </div>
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
      {box('reach', 'Another way to reach them', 160, 'Somebody who sees them, or where to leave word')}
      {box('how_known', 'How we know them', 300, 'Who brought them, or where we met')}
      {box('sizes', 'Sizes they wear', 160, 'Shirt L, pants 34 by 32, shoe 10')}
      <Speak
        words="Say what they need"
        about="Say what they need instead of typing"
        onWords={(t) => setP((x) => ({ ...x, needs: `${x.needs ? `${x.needs} ` : ''}${t}`.slice(0, 600) }))}
      />
      <label className={LABEL}>
        What they need
        <textarea
          className={`${FIELD} focus:outline`}
          rows={2}
          value={p.needs}
          maxLength={600}
          placeholder="A winter coat, and boots before it snows"
          onChange={set('needs')}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || !(p.first_name + p.last_name + p.nickname).trim()}>
          {busy ? 'Saving…' : saveWords}
        </button>
        <button type="button" className={`${BTN} focus:outline`} onClick={onCancel}>
          Not now
        </button>
      </div>
    </form>
  );
}
