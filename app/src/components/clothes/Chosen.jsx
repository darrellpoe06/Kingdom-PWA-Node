// What people chose in the store, for whoever runs the ministry to hand over (DR-2610). They alone see who gave and who chose.
import React, { useEffect, useState } from 'react';
import { dayWords } from '../../lib/clothes-ministry.js';
import { churchDateKey } from '../../lib/home-week.js';
import { BTN, CARD, MAIN } from '../wall/wall-look.js';
import WriteTo from './WriteTo.jsx';

export default function Chosen({ takes, io, run, church }) {
  const [looks, setLooks] = useState({});
  const waiting = takes.filter((k) => k.status === 'wants');
  const done = takes.filter((k) => k.status === 'has-it').sort((a, b) => String(b.done_at).localeCompare(String(a.done_at)));
  const key = waiting
    .map((k) => k.pictures?.[0])
    .filter(Boolean)
    .join('|');
  useEffect(() => {
    let on = true;
    if (key) io.lookAt(key.split('|')).then((l) => on && setLooks((old) => ({ ...old, ...l })));
    return () => {
      on = false;
    };
  }, [io, key]);
  const line = (k) => `${[...(k.colors || []), k.what].join(' ')} (${k.how_many})${k.size ? `, size ${k.size}` : ''}`;
  return (
    <div className={`${CARD} space-y-3`}>
      <h3 className="text-lg font-bold">Chosen in the store</h3>
      {waiting.length === 0 && <p className="text-base">Nobody is waiting for anything right now.</p>}
      <ul className="space-y-4">
        {waiting.map((k) => (
          <li key={k.id} className="border-b border-[#5A5751] pb-3 space-y-2 text-base">
            <p>
              Keep <strong>{line(k)}</strong> for <strong>{k.name}</strong>
            </p>
            <p className="text-sm">
              Given by {k.from} · Chosen {dayWords(churchDateKey(new Date(k.asked_at)))} ·{' '}
              {k.here ? 'It is here' : 'It has not come yet. Say so under Being given when it does.'}
            </p>
            {looks[k.pictures?.[0]] && (
              <img src={looks[k.pictures[0]]} alt={k.what} loading="lazy" className="w-32 h-32 object-cover border border-[#5A5751]" />
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`${MAIN} focus:outline`} disabled={!k.here} onClick={() => run(() => io.handed(k.id), `${k.name} has it.`)}>
                They have it
              </button>
              <button type="button" className={`${BTN} focus:outline`} onClick={() => run(() => io.letGo(k.id), `It is back in the store. ${k.name} is told.`)}>
                Put it back
              </button>
            </div>
            <WriteTo people={k.taker ? [{ id: k.taker, name: k.name }] : []} church={church} about={`About the ${k.what} you chose: `} />
          </li>
        ))}
      </ul>
      {done.length > 0 && (
        <details>
          <summary className="min-h-[44px] flex items-center text-base font-semibold cursor-pointer">
            Handed to people who chose it ({done.reduce((n, k) => n + k.how_many, 0)})
          </summary>
          <ul className="space-y-1 text-base">
            {done.slice(0, 200).map((k) => (
              <li key={k.id}>
                {dayWords(churchDateKey(new Date(k.done_at)))}: {line(k)} from {k.from} to {k.name}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
