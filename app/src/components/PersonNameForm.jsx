// The church's office writes a person's title, first and last name, once, for every ministry (0417, DR-2457).
import React, { useState } from 'react';
import { CHURCH_TITLES, fullName, splitName } from '../lib/person-name.js';

const FIELD = 'w-full p-2 min-h-[44px] border border-[#C9BFA8] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const MAIN =
  'text-sm px-3 py-2 min-h-[44px] border bg-[#1A1815] text-white border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';

export default function PersonNameForm({ name = '', kept = null, onSave }) {
  const has = !!(kept && kept.first);
  const [f, setF] = useState(() =>
    has ? { title: kept.title, first: kept.first, last: kept.last } : { ...splitName(name), ...(kept?.title ? { title: kept.title } : {}) }
  );
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    if (busy || !f.first.trim()) return;
    setBusy(true);
    const r = await onSave({ title: f.title, first: f.first.trim(), last: f.last.trim() });
    setBusy(false);
    setSaid(r.shown ? `Saved. Every ministry now says ${r.shown}.` : r.problem);
  };
  return (
    <form className="sm:col-span-2 border border-[#E8E4DC] p-3 space-y-2" onSubmit={save} data-name-form>
      <p className="text-base text-[#1A1815]">
        <b>Title and name</b>
      </p>
      {!has && <p className="text-sm text-[#5A5751]">This is a guess from the name they typed. Fix it if it is wrong, then save.</p>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className="block text-sm text-[#1A1815]">
          Title
          <select className={FIELD} value={f.title} onChange={set('title')}>
            <option value="">None</option>
            {CHURCH_TITLES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-[#1A1815]">
          First name
          <input className={FIELD} maxLength={60} value={f.first} onChange={set('first')} />
        </label>
        <label className="block text-sm text-[#1A1815]">
          Last name
          <input className={FIELD} maxLength={60} value={f.last} onChange={set('last')} />
        </label>
      </div>
      <button type="submit" className={MAIN} disabled={busy || !f.first.trim()}>
        {busy ? 'Saving…' : `Save as ${fullName(f) || '…'}`}
      </button>
      {said && (
        <p role="status" className="text-sm text-[#1A1815]">
          {said}
        </p>
      )}
    </form>
  );
}
