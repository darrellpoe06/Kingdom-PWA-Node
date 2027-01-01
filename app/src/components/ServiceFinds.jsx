// What one service gave, each thing heard where it was said; and finding what was said in any service we have (DR-2650).
import React, { useEffect, useState } from 'react';
import { useOpenWithTheWord } from '../lib/show-the-word.js';
import { KINDS } from '../lib/service-harvest-kinds.js';
import { findSaid, hearAt, mmss, momentsOf } from '../lib/service-finds.js';
import WordInline from './WordInline.jsx';

const BTN =
  'min-h-[44px] px-4 border border-[#1A1815] bg-white text-[#1A1815] text-sm font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';
const HEAR =
  'inline-flex items-center min-h-[44px] pr-3 text-sm font-semibold underline text-[#B85838] tabular-nums focus:outline focus:outline-2 focus:outline-[#B85838]';
const FEW = 5;

function Kind({ videoId, title, list }) {
  const [all, setAll] = useOpenWithTheWord();
  const shown = all ? list : list.slice(0, FEW);
  return (
    <section aria-label={title}>
      <h4 className="text-base font-bold text-[#1A1815]">
        {title} <span className="font-normal">({list.length})</span>
      </h4>
      <ul className="list-none p-0 m-0">
        {shown.map((m, i) => (
          <li key={`${m.at}-${i}`} className="flex gap-1 items-start border-b border-[#E8E4DC] text-base text-[#1A1815]">
            {m.at !== null && m.at !== undefined && (
              <a className={`${HEAR} shrink-0`} href={hearAt(videoId, m.at)} aria-label={`Hear it at ${mmss(m.at)}: ${m.w}`}>
                {mmss(m.at)}
              </a>
            )}
            <span className="py-2 min-w-0">
              {m.ref ? <WordInline text={m.ref} /> : m.w}
              {m.k === 'song' && m.to ? ` until ${mmss(m.to)}` : ''}
              {m.k === 'topic' && m.n ? `, spoken of ${m.n} times` : ''}
            </span>
          </li>
        ))}
      </ul>
      {list.length > FEW && (
        <button type="button" className={`${BTN} mt-2`} aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${list.length}`}
        </button>
      )}
    </section>
  );
}
export function WhatItGave({ videoId, read = momentsOf }) {
  const [had, setHad] = useState(null);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let on = true;
    setHad(null);
    read(videoId).then((r) => on && setHad(r));
    return () => {
      on = false;
    };
  }, [videoId, read, turn]);
  if (!had) return <p className="text-base text-[#5A5751] py-2">Opening what this service gave…</p>;
  if (!had.ok)
    return (
      <div className="py-2">
        <p className="text-base text-[#1A1815]">We could not open this one just now.</p>
        <button type="button" className={`${BTN} mt-2`} onClick={() => setTurn((n) => n + 1)}>
          Try again
        </button>
      </div>
    );
  if (!had.moments)
    return (
      <p className="text-base text-[#1A1815] py-2">
        The house has not read this one yet. It reads a new service within minutes of its words arriving, about two days after the service.
      </p>
    );
  return (
    <div className="space-y-4 py-2" data-testid="what-it-gave">
      {!had.timed && <p className="text-sm text-[#5A5751]">The minutes for this older service are still being filled in. What was said is here now.</p>}
      {Object.entries(KINDS).map(([k, title]) => {
        const list = had.moments.filter((m) => m.k === k);
        return list.length ? <Kind key={k} videoId={videoId} title={title} list={list} /> : null;
      })}
    </div>
  );
}
const day = (d) =>
  d
    ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
    : 'No date yet';
export function FindSaid({ find = findSaid }) {
  const [words, setWords] = useState('');
  const [had, setHad] = useState(null);
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault();
    if (!words.trim()) return;
    setBusy(true);
    setHad({ ...(await find(words.trim())), asked: words.trim() });
    setBusy(false);
  };
  return (
    <section aria-label="Find what was said" className="bg-white border border-[#1A1815] p-4 mb-4 space-y-3">
      <form onSubmit={go} className="space-y-2">
        <label className="block text-base font-semibold text-[#1A1815]">
          Find what was said, in any service
          <input
            type="search"
            className="mt-1 w-full min-h-[44px] px-3 border border-[#5A5751] bg-white text-[#1A1815] text-base focus:outline focus:outline-2 focus:outline-[#B85838]"
            value={words}
            maxLength={200}
            placeholder="I cannot come down"
            onChange={(e) => setWords(e.target.value)}
          />
        </label>
        <button type="submit" className={BTN} disabled={busy || !words.trim()}>
          {busy ? 'Looking…' : 'Find it'}
        </button>
      </form>
      <div role="status">
        {had && !had.ok && <p className="text-base text-[#1A1815]">We could not look just now. Please try again.</p>}
        {had?.ok && (
          <p className="text-base text-[#1A1815]">
            {had.found.length
              ? `“${had.asked}” was said in ${had.found.length === 20 ? 'these 20 services, the closest first' : `${had.found.length} ${had.found.length === 1 ? 'service' : 'services'}`}.`
              : `We did not find “${had.asked}”. Try fewer words.`}
          </p>
        )}
      </div>
      {had?.ok && had.found.length > 0 && (
        <ul className="list-none p-0 m-0 space-y-3">
          {had.found.map((f) => (
            <li key={f.video_id} className="border-b border-[#E8E4DC] pb-2 text-base text-[#1A1815]">
              <p className="font-semibold">{f.title}</p>
              <p className="text-sm text-[#5A5751]">{day(f.service_date)}</p>
              {f.spots.map((s) => (
                <p key={s.at} className="flex gap-1 items-start">
                  <a className={`${HEAR} shrink-0`} href={hearAt(f.video_id, s.at)} aria-label={`Hear it at ${mmss(s.at)}: ${f.title}`}>
                    {mmss(s.at)}
                  </a>
                  <span className="py-2 min-w-0">{s.w}</span>
                </p>
              ))}
              {!f.spots.length && (
                <p>
                  {f.near}{' '}
                  <a className={HEAR} href={hearAt(f.video_id)}>
                    Play the service
                  </a>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
