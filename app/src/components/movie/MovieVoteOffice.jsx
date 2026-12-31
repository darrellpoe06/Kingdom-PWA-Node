// The church looks at each movie somebody asked for before the vote shows it (DR-2589).
import React, { useCallback, useEffect, useState } from 'react';
import * as LIVE from '../../lib/movie-vote.js';
import { BTN, CARD, FIELD, MAIN } from '../wall/wall-look.js';
import { KindBox } from './MovieVote.jsx';

const LABEL = 'block text-sm font-semibold text-[#1A1815] my-2';
const GROUPS = [
  [
    'asked',
    'Waiting for you to look',
    [
      ['up', 'Put it on the list'],
      ['no', 'Not this one'],
    ],
  ],
  [
    'up',
    'On the list',
    [
      ['shown', 'We showed it'],
      ['no', 'Take it off'],
    ],
  ],
  ['shown', 'Already shown', [['up', 'Put it back on the list']]],
  ['no', 'Not on the list', [['up', 'Put it on the list']]],
];

export default function MovieVoteOffice({ api = LIVE, onChanged = () => {} }) {
  const [rows, setRows] = useState(null);
  const [said, setSaid] = useState('');
  const [n, setN] = useState({ title: '', about: '', kind: 'story', series: false });
  const load = useCallback(async () => {
    const r = await api.allPicks();
    if (r.ok) setRows(r.data || []);
    else setSaid(LIVE.WHY.offline);
  }, [api]);
  useEffect(() => {
    load();
  }, [load]);
  const go = async (work, done) => {
    const r = await work();
    setSaid(r.ok ? done : 'That did not go through. If it is already on one of these lists, change it there.');
    await load();
    onChanged();
    return r;
  };
  return (
    <section className={`${CARD} mt-4 text-[#1A1815]`} aria-label="The movies people can vote for" data-testid="movie-vote-office">
      <h4 className="text-lg font-bold">The movies people can vote for</h4>
      <p className="text-base">Put up only Christian movies. Check that a license can be had before a night is planned.</p>
      <p role="status" className={said ? 'text-base font-semibold my-2' : 'sr-only'}>
        {said}
      </p>
      {GROUPS.map(([key, words, acts]) => {
        const here = (rows || []).filter((p) => p.status === key);
        if (!here.length) return null;
        return (
          <details key={key} open={key === 'asked'} className="border-t border-[#5A5751]">
            <summary className="min-h-[44px] flex items-center cursor-pointer text-base font-semibold">
              {words} ({here.length})
            </summary>
            {here.map((p) => (
              <div key={p.id} className="pb-3">
                <p className="text-base">
                  <strong>{p.title}</strong> · {LIVE.KINDS[p.kind]}
                  {p.series ? ' · A series' : ''}
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {acts.map(([to, w]) => (
                    <button
                      key={to}
                      type="button"
                      className={`${BTN} focus:outline`}
                      aria-label={`${w}: ${p.title}`}
                      onClick={() => go(() => api.changePick(p.id, { status: to }), 'Done.')}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </details>
        );
      })}
      <details className="border-t border-[#5A5751]">
        <summary className="min-h-[44px] flex items-center cursor-pointer text-base font-semibold">Add a movie yourself</summary>
        <label className={LABEL}>
          Its name
          <input className={`${FIELD} focus:outline`} value={n.title} maxLength={120} onChange={(e) => setN({ ...n, title: e.target.value })} />
        </label>
        <label className={LABEL}>
          What it is about, in a sentence
          <input className={`${FIELD} focus:outline`} value={n.about} maxLength={400} onChange={(e) => setN({ ...n, about: e.target.value })} />
        </label>
        <KindBox value={n.kind} onKind={(kind) => setN({ ...n, kind })} />
        <label className="flex items-center gap-3 min-h-[44px] text-base">
          <input type="checkbox" className="w-6 h-6 accent-[#1A1815]" checked={n.series} onChange={(e) => setN({ ...n, series: e.target.checked })} />
          It is a series, with more than one part
        </label>
        <button
          type="button"
          className={`${MAIN} focus:outline`}
          disabled={!n.title.trim()}
          onClick={async () => {
            const r = await go(() => api.addPick({ ...n, title: n.title.trim(), about: n.about.trim() }), `${n.title.trim()} is on the list.`);
            if (r.ok) setN({ ...n, title: '', about: '' });
          }}
        >
          Put it on the list
        </button>
      </details>
    </section>
  );
}
