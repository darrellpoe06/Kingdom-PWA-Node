// What we gave out: how many of each thing, today, this week, this month, to the community and in our church (DR-2648). Darrell 2027-01-01: "make sure we can
// be able to say we gave out 30 jackets today, this week, 50, whatever, this month... and actually have a track record."
import React, { useState } from 'react';
import { dayWords, gaveOut, stretches, things } from '../../lib/clothes-ministry.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import { LABEL } from './PersonForm.jsx';

const PARTS = [
  ['today', 'Today'],
  ['week', 'This week'],
  ['month', 'This month'],
  ['year', 'This year'],
  ['all', 'All of it'],
  ['own', 'Choose the days'],
];
/** Pure. The whole record in words, to read out or send. */
export function recordWords(r, when) {
  if (!r.n) return `${when}: nothing was given out.`;
  const who = [r.community && `${r.community} to the community`, r.church && `${r.church} in our church`].filter(Boolean).join(' and ');
  return `${when}: we gave out ${things(r.n)} to ${r.people} ${r.people === 1 ? 'person' : 'people'}, ${who}. ${r.things.map((t) => `${t.what}: ${t.n}`).join(', ')}.`;
}

export default function Record({ had, now }) {
  const [part, setPart] = useState('today');
  const [own, setOwn] = useState({ from: stretches(now).month, to: now });
  const [copied, setCopied] = useState('');
  const from = part === 'own' ? own.from : stretches(now)[part];
  const to = part === 'own' ? own.to : now;
  const r = gaveOut(had, from, to);
  const when = part === 'own' ? `${dayWords(from)} to ${dayWords(to)}` : PARTS.find(([k]) => k === part)[1];
  return (
    <div className={`${CARD} space-y-3`} data-testid="clothes-record">
      <h3 className="text-lg font-bold">What we gave out</h3>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Which days">
        {PARTS.map(([k, w]) => (
          <button
            key={k}
            type="button"
            aria-pressed={part === k}
            className={`${part === k ? ON : BTN} focus:outline`}
            onClick={() => {
              setPart(k);
              setCopied('');
            }}
          >
            {w}
          </button>
        ))}
      </div>
      {part === 'own' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            ['from', 'From'],
            ['to', 'To'],
          ].map(([k, w]) => (
            <label key={k} className={LABEL}>
              {w}
              <input
                type="date"
                className={`${FIELD} focus:outline`}
                value={own[k]}
                max={now}
                onChange={(e) => setOwn({ ...own, [k]: e.target.value || now })}
              />
            </label>
          ))}
        </div>
      )}
      <dl className="grid grid-cols-2 gap-3">
        {[
          ['Given out', r.n],
          ['People helped', r.people],
          ['To the community', r.community],
          ['In our church', r.church],
          ['Came in', r.came],
        ].map(([w, n]) => (
          <div key={w} className="border border-[#5A5751] p-3">
            <dt className="text-sm">{w}</dt>
            <dd className="text-2xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>
      {r.n ? (
        <ul className="text-base list-none p-0">
          {r.things.map((t) => (
            <li key={t.what} className="flex justify-between gap-3 border-b border-[#5A5751] py-2">
              <span>
                <strong>{t.what}</strong>
                {t.church > 0 && t.community > 0 && (
                  <span className="block text-sm">
                    {t.community} to the community, {t.church} in our church
                  </span>
                )}
              </span>
              <strong className="text-lg">{t.n}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-base">Nothing was given out in these days.</p>
      )}
      <button
        type="button"
        className={`${MAIN} focus:outline`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(recordWords(r, when));
            setCopied('Copied. You can paste it in a message.');
          } catch {
            setCopied(recordWords(r, when));
          }
        }}
      >
        Copy this to send
      </button>
      <p role="status" className={copied ? 'text-base font-semibold' : 'sr-only'}>
        {copied}
      </p>
    </div>
  );
}
