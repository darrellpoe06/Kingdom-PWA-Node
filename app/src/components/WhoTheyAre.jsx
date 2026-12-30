// One person's records, on their row, and the count of people who are on a record and not connected to it (DR-2501).
import React, { useState } from 'react';
import { grouped, notConnected, whoLines } from '../lib/who-is-who.js';

const SHOWN = 4; // the rest are one tap away, so one person's records never push everybody else off the page (DR-2531)

export default function WhoTheyAre({ recs = [] }) {
  const [all, setAll] = useState(false);
  const every = grouped(whoLines(recs));
  if (!every.length) return null;
  const lines = all ? every : every.slice(0, SHOWN);
  return (
    <div>
      <ul className="text-xs" data-testid="who-they-are">
        {lines.map((l, i) => (
          <li key={`${l.app}-${l.text}-${i}`} className={l.fix ? 'text-[#8C2F2F] font-semibold' : 'text-[#5A5751]'}>
            {l.app}: {l.text}. {l.connected ? 'Connected' : l.waits ? 'Opens for them the next time they come in' : 'Not connected'}
            {l.times > 1 ? `, ${l.times} times` : ''}
          </li>
        ))}
      </ul>
      {every.length > SHOWN && (
        <button
          type="button"
          aria-expanded={all}
          className="min-h-[44px] text-xs font-semibold underline focus:outline focus:outline-2"
          onClick={() => setAll(!all)}
        >
          {all ? 'Show fewer' : `Show all ${every.length}`}
        </button>
      )}
    </div>
  );
}

export function NotConnected({ got }) {
  if (!got) return null;
  if (!got.ok) return <p className="text-xs text-[#8C2F2F]">Who each person is could not be read: {got.reason}.</p>;
  const n = notConnected(got.data);
  return (
    <p className={`text-sm mb-2 ${n ? 'text-[#8C2F2F] font-semibold' : 'text-[#5A5751]'}`} data-testid="not-connected">
      {n
        ? `${n} ${n === 1 ? 'person has' : 'people have'} signed in, ${n === 1 ? 'is' : 'are'} on your records, and ${n === 1 ? 'is' : 'are'} not connected yet.`
        : 'Everyone signed in who has a place on your records is connected.'}
    </p>
  );
}
