// Which movie next? Anybody votes and asks for a movie; the most wanted is first (DR-2589).
import React, { useCallback, useEffect, useState } from 'react';
import * as LIVE from '../../lib/movie-vote.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';

const { KINDS, WHY, ofKind, placeOf } = LIVE;
const LABEL = 'block text-sm font-semibold text-[#1A1815]';
export const KindBox = ({ value, onKind }) => (
  <label className={LABEL}>
    What type is it?
    <select className={`${FIELD} focus:outline`} value={value} onChange={(e) => onKind(e.target.value)}>
      {Object.entries(KINDS).map(([k, w]) => (
        <option key={k} value={k}>
          {w}
        </option>
      ))}
    </select>
  </label>
);

export default function MovieVote({ api = LIVE, fresh = 0 }) {
  const [list, setList] = useState(null);
  const [kind, setKind] = useState('all');
  const [said, setSaid] = useState('');
  const [asking, setAsking] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('story');
  const [series, setSeries] = useState(false);
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    const r = await api.picks();
    if (r.ok) setList(r.data || []);
    else setSaid(WHY.offline);
  }, [api]);
  useEffect(() => {
    load();
  }, [load, fresh]);
  const vote = async (p) => {
    setBusy(p.id);
    const r = await api.vote(p.id, !p.mine);
    setBusy('');
    setSaid(r.ok ? (p.mine ? `Your vote for ${p.title} is taken back.` : `You voted for ${p.title}.`) : WHY[r.why] || WHY.offline);
    await load();
  };
  const ask = async (e) => {
    e.preventDefault();
    setBusy('ask');
    const r = await api.askFor(title.trim(), type, series);
    setBusy('');
    if (!r.ok) return setSaid(WHY[r.why] || WHY.offline);
    setSaid(
      r.state === 'up' ? `${title.trim()} is already on the list. Vote for it below.` : 'Thank you. The church looks at each title before it goes on the list.'
    );
    setTitle('');
    setAsking(false);
    return r.state === 'up' && load();
  };
  const all = list || [];
  const shown = ofKind(all, kind);
  return (
    <section className={`${CARD} mt-4 text-[#1A1815]`} aria-labelledby="movie-vote" data-testid="movie-vote">
      <h3 id="movie-vote" className="text-xl font-bold">
        Which movie next?
      </h3>
      <p className="text-base">
        Vote for as many as you like. The most wanted is first. Every one is a Christian movie, and the church looks at each before it goes up.
      </p>
      <p role="status" className={said ? 'text-base font-semibold my-2' : 'sr-only'}>
        {said}
      </p>
      {list?.length === 0 && <p className="text-base my-2">No movie is on the list yet. Ask for the first one.</p>}
      {new Set(all.map((p) => p.kind)).size > 1 && (
        <div className="flex flex-wrap gap-2 my-3" role="group" aria-label="Type of movie">
          {[['all', 'All'], ...Object.entries(KINDS).filter(([k]) => all.some((p) => p.kind === k))].map(([k, w]) => (
            <button key={k} type="button" aria-pressed={kind === k} className={`${kind === k ? ON : BTN} focus:outline`} onClick={() => setKind(k)}>
              {w}
            </button>
          ))}
        </div>
      )}
      <ol className="my-2">
        {shown.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-t border-[#5A5751] py-3">
            <span className="text-2xl font-bold w-8 shrink-0 text-center">{placeOf(shown, p)}</span>
            <span className="min-w-0 flex-1">
              <strong className="block text-base">{p.title}</strong>
              <span className="block text-sm">
                {KINDS[p.kind]}
                {p.series ? ' · A series' : ''} · {p.votes} {p.votes === 1 ? 'vote' : 'votes'}
              </span>
              {p.about && <span className="block text-sm">{p.about}</span>}
            </span>
            <button
              type="button"
              aria-pressed={p.mine}
              aria-label={p.mine ? `Take back my vote for ${p.title}` : `Vote for ${p.title}`}
              className={`${p.mine ? ON : BTN} shrink-0 focus:outline`}
              disabled={busy === p.id}
              onClick={() => vote(p)}
            >
              {p.mine ? 'Voted ✓' : 'Vote'}
            </button>
          </li>
        ))}
      </ol>
      {asking ? (
        <form onSubmit={ask} className="border-t border-[#5A5751] pt-3 space-y-3">
          <label className={LABEL}>
            The name of the movie or series
            <input className={`${FIELD} focus:outline`} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <KindBox value={type} onKind={setType} />
          <label className="flex items-center gap-3 min-h-[44px] text-base">
            <input type="checkbox" className="w-6 h-6 accent-[#1A1815]" checked={series} onChange={(e) => setSeries(e.target.checked)} />
            It is a series, with more than one part
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={`${MAIN} focus:outline`} disabled={!title.trim() || busy === 'ask'}>
              Ask for it
            </button>
            <button type="button" className={`${BTN} focus:outline`} onClick={() => setAsking(false)}>
              Not now
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className={`${BTN} focus:outline`} onClick={() => setAsking(true)}>
          Ask for a movie that is not here
        </button>
      )}
    </section>
  );
}
