// One person's records, on their row, and the count of people who are on a record and not connected to it (DR-2501).
import React from 'react';
import { notConnected, whoLines } from '../lib/who-is-who.js';

export default function WhoTheyAre({ recs = [] }) {
  const lines = whoLines(recs);
  if (!lines.length) return null;
  return (
    <ul className="text-xs" data-testid="who-they-are">
      {lines.map((l, i) => (
        <li key={`${l.app}-${l.text}-${i}`} className={l.fix ? 'text-[#8C2F2F] font-semibold' : 'text-[#5A5751]'}>
          {l.app}: {l.text}. {l.connected ? 'Connected' : 'Not connected'}
        </li>
      ))}
    </ul>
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
