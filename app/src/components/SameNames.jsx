// The church's own lists hold a name and no cell. The office is shown the likeness and says it is the same person (DR-2524).
import React, { useCallback, useEffect, useState } from 'react';
import { loadSameNames, tieRecord } from '../lib/church-newcomers.js';
import { opsMinistryLabel } from '../lib/ministry-ops.js';

const serif = { fontFamily: 'Fraunces, serif' };
export const listName = (place) => (place === 'choir' ? 'Choir' : opsMinistryLabel(place));
export const onList = (s) => `${s.name}, on the ${listName(s.place)} list${s.part ? ` (${s.part})` : ''}`;

/** `people`: who is in the church, { user_id: name }. Nothing is drawn when there is nothing to ask. */
export default function SameNames({ people = {}, asked = 0 }) {
  const [all, setAll] = useState([]);
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const load = useCallback(async () => setAll(await loadSameNames()), []);
  useEffect(() => {
    load();
  }, [load, asked]);
  const some = all.filter((s) => people[s.user_id]);
  if (!some.length && !said) return null;
  const yes = async (s) => {
    setBusy(s.record_id);
    const got = await tieRecord(s.user_id, s.record_id);
    setSaid(got.ok ? `Done. The ${listName(s.place)} list is tied to ${people[s.user_id]}.` : 'That did not go through. Nothing changed. Try again.');
    await load();
    setBusy('');
  };
  return (
    <section className="bg-white border border-[#1A1815] p-4" data-same-names aria-label="Already on your lists">
      <div className="text-sm font-semibold text-[#1A1815]" style={serif}>
        Already on your lists: is this the same person?
      </div>
      {said && (
        <p className="text-sm mt-2 text-[#1A1815]" style={serif} role="status">
          {said}
        </p>
      )}
      <ul className="mt-2 space-y-2">
        {some.map((s) => (
          <li key={`${s.user_id}${s.record_id}`} className="border border-[#E8E4DC] p-3">
            <p className="text-sm text-[#1A1815]" style={serif}>
              <strong>{people[s.user_id]}</strong> signs in here. You also have {onList(s)}.
            </p>
            <button
              type="button"
              disabled={!!busy}
              className="mt-2 text-xs px-3 min-h-[44px] border border-[#1A1815] font-semibold bg-[#1A1815] text-white disabled:opacity-50 focus:outline focus:outline-2 focus:outline-[#B85838]"
              aria-label={`${people[s.user_id]} is the same person as ${onList(s)}`}
              onClick={() => yes(s)}
            >
              Yes, the same person
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
