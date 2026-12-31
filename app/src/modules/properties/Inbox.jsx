// One inbox for the rentals: what came in, what went out, and the texts. An owner chooses who else sees it, and since when.
//
// Darrell, 2026-12-28: "a group inbox outbox... for whatever season, and they can see historical if they want to, or we can
// let them see historical or not, or they can only see from today." (DR-2487) The database holds the line, not this screen.
import React, { useCallback, useEffect, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import MessageWords from '../../components/MessageWords.jsx';
import PickWho, { theChosen } from './PickWho.jsx';
import Texts from './Texts.jsx';
import { moments, today } from './inbox-cloud.js';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const RING = 'focus:outline focus:outline-2';
const NOBODY = new Set();
const day = (at) => new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const lastDay = (at) => day(new Date(new Date(at).getTime() - 1));

const HOW = [
  ['all', 'Everything, past and new'],
  ['from', 'Only from a day on'],
  ['season', 'Only for a season'],
  ['none', 'Not at all'],
  ['usual', 'As it was before I chose'],
];
export const whatTheySee = (p) => {
  if (p.how === 'all') return 'sees everything';
  if (p.how === 'none') return 'sees none of it, only what is sent to them by name';
  if (p.how === 'from') return `sees from ${day(p.see_from)} on`;
  if (p.how === 'season') return `sees ${day(p.see_from)} to ${lastDay(p.see_until)}`;
  return p.seat === 'worker' ? 'sees Team talk sent to the workers' : 'sees everything they may message about';
};

export function WhoSees({ instanceId, ops }) {
  const [people, setPeople] = useState(null);
  const [picked, setPicked] = useState(NOBODY);
  const [how, setHow] = useState('all');
  const [from, setFrom] = useState(today());
  const [until, setUntil] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await ops.whoSeesIt(instanceId);
    setPeople(r.ok ? r.data || [] : []);
    if (!r.ok) setNote(`This could not be read: ${r.reason}.`);
  }, [instanceId, ops]);
  useEffect(() => {
    load();
  }, [load]);
  if (!people) return <p className={SMALL}>Reading&hellip;</p>;
  const list = people.map((p) => ({ id: p.person, label: p.name, about: `${p.seat === 'worker' ? '1099 worker' : p.seat}, ${whatTheySee(p)}` }));
  const chosen = theChosen(list, picked);
  const ready = chosen.length > 0 && (!['from', 'season'].includes(how) || from) && (how !== 'season' || (until && until >= from));
  const save = async () => {
    setBusy(true);
    const m = moments(how, from, until);
    const missed = [];
    for (const p of chosen) {
      const r = await ops.letThemSee(instanceId, p.id, how, m.from, m.until);
      if (!r.ok) missed.push(`${p.label}: ${r.reason}`);
    }
    setBusy(false);
    setNote(missed.length ? `Not saved for ${missed.join('; ')}.` : `Saved for ${chosen.map((p) => p.label).join(', ')}.`);
    if (!missed.length) setPicked(NOBODY);
    load();
  };
  return (
    <section className={CARD} data-testid="who-sees">
      <h3 className={H}>Who sees this inbox</h3>
      <p className={SMALL}>
        You and the other owners always see all of it. Everyone keeps what they have now until you choose for them. What is sent to somebody by name, they
        always see.
      </p>
      <PickWho id="sees" all="Everyone" people={list} picked={picked} setPicked={setPicked} disabled={busy} />
      <fieldset className="my-2">
        <legend className="text-sm text-[#1A1815]">What they may see</legend>
        {HOW.map(([k, words]) => (
          <label key={k} className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
            <input type="radio" name="inbox-how" className="w-5 h-5" checked={how === k} data-testid={`how-${k}`} onChange={() => setHow(k)} />
            <span>{words}</span>
          </label>
        ))}
      </fieldset>
      {['from', 'season'].includes(how) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
          <label className={SMALL}>
            From
            <input type="date" className={FIELD} value={from} data-testid="sees-from" onChange={(e) => setFrom(e.target.value)} />
          </label>
          {how === 'season' && (
            <label className={SMALL}>
              Through
              <input type="date" className={FIELD} value={until} min={from} data-testid="sees-until" onChange={(e) => setUntil(e.target.value)} />
            </label>
          )}
        </div>
      )}
      <button type="button" className={`${MAIN} ${RING}`} disabled={!ready || busy} data-testid="sees-save" onClick={save}>
        {busy
          ? 'Saving…'
          : !chosen.length
            ? 'Choose who'
            : !ready
              ? 'Choose the days'
              : `Save for ${chosen.length === 1 ? chosen[0].label : `${chosen.length} people`}`}
      </button>
      {note && (
        <p className="text-sm text-[#1A1815] mt-2" role="status">
          {note}
        </p>
      )}
    </section>
  );
}

const VIEWS = [
  ['all', 'Everything'],
  ['in', 'Came in'],
  ['out', 'Went out'],
  ['texts', 'Texts'],
];

export default function Inbox({ instanceId, ops, me = null, owner = false }) {
  const [view, setView] = useState('all');
  const [find, setFind] = useState('');
  const [limit, setLimit] = useState(100);
  const [got, setGot] = useState(null);
  useEffect(() => {
    let on = true;
    const applicants = owner && ops.loadApplicantTalk ? ops.loadApplicantTalk(instanceId, limit) : Promise.resolve({ ok: true, data: [] });
    Promise.all([ops.loadInbox(instanceId, limit), applicants]).then(([r, a]) => {
      if (!on) return;
      if (!r.ok) return setGot(r);
      const data = [...(r.data || []), ...(a.data || [])].sort((x, y) => String(y.at).localeCompare(String(x.at)));
      setGot({ ...r, data, more: r.more || a.more, part: r.part || !a.ok || Boolean(a.part) });
    });
    return () => {
      on = false;
    };
  }, [instanceId, ops, limit, owner]);
  const word = find.trim().toLowerCase();
  const rows = (got?.data || []).filter((m) => (view === 'all' || m.way === view) && (!word || [m.from, m.to, m.body].join(' ').toLowerCase().includes(word)));
  return (
    <>
      <section className={CARD} data-testid="inbox">
        <h3 className={H}>Inbox and sent</h3>
        <div className="flex flex-wrap gap-1 mb-2" role="group" aria-label="What to show">
          {VIEWS.map(([k, words]) => (
            <button
              key={k}
              type="button"
              className={`${view === k ? MAIN : PLAIN} ${RING}`}
              aria-pressed={view === k}
              data-testid={`inbox-${k}`}
              onClick={() => setView(k)}
            >
              {words}
            </button>
          ))}
        </div>
        {view === 'texts' ? (
          <Texts instanceId={instanceId} ops={ops} />
        ) : !got ? (
          <p className={SMALL}>Reading&hellip;</p>
        ) : !got.ok ? (
          <p className="text-sm text-[#8C2F2F]">The inbox could not be read: {got.reason}.</p>
        ) : (
          <>
            <input
              type="search"
              className={FIELD}
              value={find}
              placeholder="Find a name or a word"
              aria-label="Find a name or a word"
              onChange={(e) => setFind(e.target.value)}
            />
            {got.part && <p className="text-sm text-[#8C2F2F]">Part of it could not be read just now.</p>}
            {!rows.length && <p className={`${SMALL} mt-2`}>{word ? 'Nothing with that in it.' : 'Nothing yet.'}</p>}
            <ul className="mt-2">
              {rows.map((m) => (
                <li key={m.id} className="border-t border-[#E8E4DC] py-2">
                  <p className="text-[0.75rem] text-[#5A5751]">
                    {m.way === 'in' ? 'Came in' : 'Went out'} · {m.by && m.by === me ? 'You' : m.from}
                    {m.to ? ` to ${m.to}` : ''} ·{' '}
                    {new Date(m.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </p>
                  <p className="text-sm text-[#1A1815] whitespace-pre-line break-words">
                    <MessageWords text={m.body} />
                  </p>
                </li>
              ))}
            </ul>
            {got.more && (
              <button type="button" className={`${PLAIN} ${RING}`} onClick={() => setLimit(limit + 200)}>
                Show older
              </button>
            )}
          </>
        )}
      </section>
      {owner && <WhoSees instanceId={instanceId} ops={ops} />}
    </>
  );
}
