// How it is spread: what comes in against what goes out, how many different people, what is running low, and who has waited.
import React, { useState } from 'react';
import { WHO_FOR, agoWords, fullName, howItIsSpread, longestWait, things } from '../../lib/clothes-ministry.js';
import { BTN, CARD, ON } from '../wall/wall-look.js';

export default function HowItIsSpread({ came, people, given, takes = [], now, withPeople, onPerson }) {
  const [days, setDays] = useState(30);
  const s = howItIsSpread({ came, people, given, takes }, days, now);
  const waiting = longestWait(withPeople).slice(0, 10);
  const numbers = [
    ['Came in', s.in],
    ['Given out', s.out],
    ['Different people helped', s.helped],
    ['People we met', s.newPeople],
  ];
  return (
    <>
      <div className={`${CARD} space-y-3`}>
        <h3 className="text-lg font-bold">How it is spread</h3>
        <div className="flex flex-wrap gap-2">
          {[
            [30, 'Last 30 days'],
            [90, 'Last 90 days'],
            [365, 'Last year'],
          ].map(([n, w]) => (
            <button key={n} type="button" aria-pressed={days === n} className={`${days === n ? ON : BTN} focus:outline`} onClick={() => setDays(n)}>
              {w}
            </button>
          ))}
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {numbers.map(([w, n]) => (
            <div key={w} className="border border-[#5A5751] p-3">
              <dt className="text-sm">{w}</dt>
              <dd className="text-2xl font-bold">{n}</dd>
            </div>
          ))}
        </dl>
        {s.topThree !== null && (
          <p className="text-base">
            The three people given the most had {s.topThree} of the {things(s.out)}.
          </p>
        )}
      </div>
      <div className={`${CARD} space-y-2`}>
        <h3 className="text-lg font-bold">Left on the shelf: {s.leftAll}</h3>
        <ul className="text-base">
          {s.left.map((l) => (
            <li key={l.key}>
              {WHO_FOR[l.key]}: <strong>{l.left || 'none'}</strong>
            </li>
          ))}
        </ul>
      </div>
      <div className={`${CARD} space-y-2`}>
        <h3 className="text-lg font-bold">Who has waited longest</h3>
        {!waiting.length && <p className="text-base">Nobody is written down yet.</p>}
        <ul className="space-y-2">
          {waiting.map((p) => (
            <li key={p.id}>
              <button type="button" className={`${BTN} w-full py-2 text-left focus:outline`} onClick={() => onPerson(p.id)}>
                <span className="block text-base font-bold">{fullName(p)}</span>
                <span className="block font-normal">
                  {p.last ? `Last here ${agoWords(p.last, now)}` : `Not given anything yet. We met them ${agoWords(p.met_on, now)}.`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
