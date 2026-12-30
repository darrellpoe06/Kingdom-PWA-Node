// The time, and the time left (DR-2570). Darrell 2026-12-30: "I don't want it to be distracting though, but I do want it to be
// something like a clock sitting. So the time it is, and also a timer." No flashing and no sound: the numbers change and nothing else.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { churchInstanceId } from '../lib/church-instance.js';
import { clockFace, pastClocks, readClock, setClock, speakersPart, startClock, stopClock } from '../lib/service-clock.js';
import { useScreenAwake } from '../lib/screen-awake.js';
import { BTN, CARD, FIELD, MAIN } from './wall/wall-look.js';

const LIVE = { readClock, setClock, startClock, stopClock, pastClocks, church: churchInstanceId };
const TONE = { last: '#E8C66A', over: '#F0A58F' };

/** The whole screen, for the one who is speaking: the time left in the middle, the time it is above it. */
function ForTheSpeaker({ face, onClose }) {
  useScreenAwake(true);
  const box = useRef(null);
  useEffect(() => {
    box.current?.focus();
    const key = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-label="The speaker’s clock"
      data-testid="speaker-clock"
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center text-center"
      style={{ background: '#14110E', color: '#FAF8F4', containerType: 'size', outline: 'none' }}
    >
      <div style={{ fontSize: 'min(9cqw, 12cqh)', color: '#CFC9BD' }}>{face.time}</div>
      <div
        role="timer"
        style={{
          fontSize: `min(${face.left.length > 5 ? 20 : 30}cqw, 46cqh)`,
          fontWeight: 700,
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
          color: TONE[face.state] || '#FAF8F4',
        }}
      >
        {face.left || face.time}
      </div>
      <div style={{ fontSize: 'min(5cqw, 7cqh)', color: '#CFC9BD' }}>{[face.title, face.note].filter(Boolean).join(', ') || 'Nothing is being timed'}</div>
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 min-h-[44px] px-4 border border-[#CFC9BD] bg-transparent text-[#FAF8F4] text-base focus:outline focus:outline-2 focus:outline-[#E8C66A]"
      >
        Close
      </button>
    </div>
  );
}

function HowItWent({ rows }) {
  if (!rows?.length) return null;
  const took = (r) => Math.max(1, Math.round((new Date(r.ended_at) - new Date(r.began_at)) / 60000));
  return (
    <details data-testid="clock-history">
      <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815]">How the last ones went</summary>
      <table className="w-full text-sm text-[#1A1815] tabular-nums">
        <thead>
          <tr className="text-left">
            <th scope="col">Day</th>
            <th scope="col">What</th>
            <th scope="col">Given</th>
            <th scope="col">Took</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-[#E8E4DC]">
              <td className="py-1 pr-2">{new Date(r.began_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
              <td className="py-1 pr-2">{r.title}</td>
              <td className="py-1 pr-2">{r.minutes} min</td>
              <td className="py-1">{took(r)} min</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export default function ServiceClock({ segments = [], io = LIVE }) {
  const [church, setChurch] = useState(null);
  const [clock, setIt] = useState(null);
  const [away, setAway] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [big, setBig] = useState(false);
  const [past, setPast] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const part = speakersPart(segments);
  const [minutes, setMinutes] = useState('');
  const skew = useRef(0);

  useEffect(() => {
    let on = true;
    Promise.resolve(io.church())
      .catch(() => null)
      .then((id) => on && setChurch(id || null));
    return () => {
      on = false;
    };
  }, [io]);
  const read = useCallback(async () => {
    if (!church) return;
    const got = await io.readClock(church);
    setAway(!got.ok); // what is running goes on counting here
    if (!got.ok) return;
    if (got.data) skew.current = new Date(got.data.at).getTime() - Date.now();
    setIt(got.data);
  }, [church, io]);
  useEffect(() => {
    read();
    const ask = setInterval(() => document.visibilityState !== 'hidden' && read(), 5000);
    const tick = setInterval(() => setNow(Date.now() + skew.current), 500);
    return () => {
      clearInterval(ask);
      clearInterval(tick);
    };
  }, [read]);
  const may = !!clock?.may;
  const running = clock?.running;
  useEffect(() => {
    if (may && church) Promise.resolve(io.pastClocks(church)).then(setPast);
  }, [may, church, io, running?.id]);
  const go = async (what) => {
    setBusy(true);
    setSaid('');
    const got = await what();
    setBusy(false);
    if (!got.ok)
      setSaid(got.code === '42501' ? 'The office has not opened the clock to you.' : 'That did not go through. The clock is as it was. Press it again.');
    await read();
  };
  if (!clock) return null;
  const face = clockFace(clock, now);
  const given = Number(minutes) > 0 ? Number(minutes) : part.minutes;
  return (
    <section className={`${CARD} mb-3 space-y-2`} aria-label="Clock and timer" data-testid="service-clock">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-lg text-[#1A1815] tabular-nums">{face.time}</span>
        {face.left && (
          <span className="text-lg font-semibold text-[#1A1815] tabular-nums" data-testid="clock-left">
            {face.left} <span className="text-sm font-normal text-[#5A5751]">{face.note}</span>
          </span>
        )}
        {face.title && <span className="text-sm text-[#5A5751]">{face.title}</span>}
        <button type="button" className={`${BTN} ml-auto`} onClick={() => setBig(true)}>
          Full screen
        </button>
      </div>
      {away && <p className="text-sm text-[#5A5751]">No signal. It goes on counting here.</p>}
      {may && !running && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm text-[#5A5751]">
            Minutes
            <input
              type="number"
              min="1"
              max="300"
              inputMode="numeric"
              className={`${FIELD} !w-24 block`}
              value={minutes}
              placeholder={String(part.minutes)}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <button type="button" className={MAIN} disabled={busy} onClick={() => go(() => io.startClock(church, part.title, Math.min(300, given)))}>
            Start the speaker’s timer
          </button>
        </div>
      )}
      {may && running?.by === 'hand' && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={BTN} disabled={busy} onClick={() => go(() => io.setClock(church, Math.min(300, Number(running.minutes) + 5)))}>
            5 more minutes
          </button>
          <button
            type="button"
            className={BTN}
            disabled={busy || Number(running.minutes) <= 5}
            onClick={() => go(() => io.setClock(church, Number(running.minutes) - 5))}
          >
            5 fewer
          </button>
          <button type="button" className={BTN} disabled={busy} onClick={() => go(() => io.stopClock(church))}>
            They are done
          </button>
        </div>
      )}
      {may && running?.by === 'plan' && <p className="text-sm text-[#5A5751]">This follows the service on the wall by itself.</p>}
      {said && (
        <p role="alert" className="text-sm text-[#7A1F1F]">
          {said}
        </p>
      )}
      {may && <HowItWent rows={past} />}
      {big && <ForTheSpeaker face={face} onClose={() => setBig(false)} />}
    </section>
  );
}
