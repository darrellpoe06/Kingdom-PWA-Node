// The time, and the time left (DR-2570). Darrell 2026-12-30: "I don't want it to be distracting though, but I do want it to be
// something like a clock sitting. So the time it is, and also a timer." No flashing and no sound: the numbers change and nothing else.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { churchInstanceId } from '../lib/church-instance.js';
import { clockFace, pastClocks, readClock, setClock, speakersPart, startClock, stopClock } from '../lib/service-clock.js';
import { endPlan, goTo, readControls } from '../lib/church-wall.js';
import { loadPlans, stepFrom } from '../lib/church-wall-plan.js';
import { useScreenAwake } from '../lib/screen-awake.js';
import { letItFill } from '../lib/monitors.js';
import { useMonitorChoice } from './ChooseMonitor.jsx';
import { BTN, CARD, FIELD, MAIN } from './wall/wall-look.js';

const LIVE = { readClock, setClock, startClock, stopClock, pastClocks, church: churchInstanceId, readControls, loadPlans, goTo, endPlan };
const TONE = { last: '#E8C66A', over: '#F0A58F' };

const BIG_BTN =
  'min-h-[56px] px-5 border border-[#CFC9BD] bg-[#14110E] text-[#FAF8F4] text-lg font-semibold disabled:opacity-40 focus:outline focus:outline-2 focus:outline-[#E8C66A]';
/** Really the whole screen, with no window around it, where the browser allows it. */
const fill = (el) => {
  try {
    el?.requestFullscreen?.()?.catch?.(() => {});
  } catch {
    /* it still fills the window */
  }
};
const unfill = () => {
  try {
    if (document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => {});
  } catch {
    /* already back */
  }
};

/**
 * The whole screen, for the one who is speaking: the time left in the middle, the time it is above it. The buttons show when the mouse
 * moves or the screen is touched, and go away again. `along`: { back, next, go } while the wall runs a planned service.
 */
function ForTheSpeaker({ face, onClose, along, more, busy }) {
  useScreenAwake(true);
  const box = useRef(null);
  const [still, setStill] = useState(false);
  const live = useRef({});
  live.current = { onClose, along, busy };
  useEffect(() => {
    const el = box.current;
    el?.focus();
    fill(el);
    let was = false;
    const key = (e) => {
      const { along: a, busy: b, onClose: close } = live.current;
      const to = { ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'back', PageUp: 'back' }[e.key];
      if (e.key !== 'Escape' && !to) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // what is under this screen does not move too
      if (e.key === 'Escape') close();
      else if (a?.[to] && !b) a.go(a[to].id);
    };
    // Leaving full screen by the browser's own way closes it too.
    const changed = () => {
      if (document.fullscreenElement) was = true;
      else if (was) live.current.onClose();
    };
    window.addEventListener('keydown', key, true);
    document.addEventListener('fullscreenchange', changed);
    return () => {
      window.removeEventListener('keydown', key, true);
      document.removeEventListener('fullscreenchange', changed);
      unfill();
    };
  }, []);
  useEffect(() => {
    let timer;
    const wake = () => {
      setStill(false);
      clearTimeout(timer);
      timer = setTimeout(() => setStill(true), 5000);
    };
    wake();
    const on = ['pointermove', 'pointerdown', 'keydown'];
    on.forEach((k) => window.addEventListener(k, wake, true));
    return () => {
      clearTimeout(timer);
      on.forEach((k) => window.removeEventListener(k, wake, true));
    };
  }, []);
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="dialog"
      aria-label="The speaker’s clock"
      data-testid="speaker-clock"
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center text-center"
      style={{ background: '#14110E', color: '#FAF8F4', containerType: 'size', outline: 'none', cursor: still ? 'none' : 'default' }}
    >
      <div style={{ fontSize: face.left ? 'min(9cqw, 12cqh)' : 'min(24cqw, 40cqh)', color: face.left ? '#CFC9BD' : '#FAF8F4', fontWeight: face.left ? 400 : 700 }}>
        {face.time}
      </div>
      {face.left && (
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
          {face.left}
        </div>
      )}
      <div style={{ fontSize: 'min(5cqw, 7cqh)', color: '#CFC9BD' }}>{face.note || 'Nothing is being timed'}</div>
      <div
        data-testid="speaker-clock-buttons"
        className="absolute inset-x-0 bottom-0 p-3 flex flex-wrap justify-center gap-3"
        style={{ opacity: still ? 0 : 1, pointerEvents: still ? 'none' : 'auto' }}
      >
        {along && (
          <>
            <button type="button" className={BIG_BTN} disabled={busy || !along.back} onClick={() => along.go(along.back.id)}>
              ← Back{along.back ? `: ${along.back.title}` : ''}
            </button>
            <button type="button" className={BIG_BTN} disabled={busy || !along.next} onClick={() => along.go(along.next.id)}>
              {along.next ? `Next: ${along.next.title}` : 'This is the last part'} →
            </button>
          </>
        )}
        {more.map(([name, act, off]) => (
          <button key={name} type="button" className={BIG_BTN} disabled={busy || off} onClick={act}>
            {name}
          </button>
        ))}
        <button type="button" onClick={onClose} className={BIG_BTN}>
          Close
        </button>
      </div>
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

/** The clock by itself, on the monitor it was sent to (DR-2613). `part`: whose time it is, carried from the page that sent it. */
const clockAddress = (part, loc = window.location) =>
  `${loc.origin}/lovecorner/app/?clock=1&part=${encodeURIComponent(part.title)}&minutes=${encodeURIComponent(part.minutes)}`;
export function ClockWindow({ search = window.location.search, io }) {
  const from = new URLSearchParams(search);
  const segments = [{ title: from.get('part') || '', sector: 'pulpit', plannedMinutes: from.get('minutes') }];
  useEffect(() => letItFill(), []);
  return <ServiceClock segments={segments} io={io} alone />;
}

export default function ServiceClock({ segments = [], io = LIVE, alone = false }) {
  const [church, setChurch] = useState(null);
  const [clock, setIt] = useState(null);
  const [away, setAway] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [big, setBig] = useState(alone);
  const [past, setPast] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const part = speakersPart(segments);
  const [minutes, setMinutes] = useState('');
  const skew = useRef(0);
  const closeBig = useCallback(() => (alone ? window.close() : setBig(false)), [alone]);
  const [showBig, chooseMonitor] = useMonitorChoice({ what: 'the clock', address: clockAddress(part), name: 'church-clock', onHere: () => setBig(true) });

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
  // While the wall runs a planned service, the clock can move it along, for whoever runs the wall.
  const [wall, setWall] = useState(null); // { run, plan }
  const byPlan = may && running?.by === 'plan';
  const readWall = useCallback(async () => {
    if (!byPlan || !io.readControls) return setWall(null);
    const got = await io.readControls(church);
    const run = got.ok ? got.data?.run : null;
    if (!run?.plan) return got.ok ? setWall(null) : undefined;
    const plan = (await io.loadPlans(church))?.find((p) => p.id === run.plan);
    return plan ? setWall({ run, plan }) : undefined;
  }, [byPlan, church, io]);
  useEffect(() => {
    readWall();
  }, [readWall, clock]);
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
  const at = (dir) => wall && wall.plan.parts.find((p) => p.id === stepFrom(wall.plan, wall.run.part, dir));
  const along = wall && { back: at(-1), next: at(1), go: (part) => go(() => io.goTo(church, wall.run.plan, part)) };
  if (!clock) {
    return alone ? (
      <p role="status" className="fixed inset-0 grid place-items-center text-2xl" style={{ background: '#14110E', color: '#FAF8F4' }}>
        {away ? 'No signal. The clock shows as soon as it is back.' : 'Opening the clock…'}
      </p>
    ) : null;
  }
  const given = Number(minutes) > 0 ? Number(minutes) : part.minutes;
  const face = clockFace(clock, now);
  const more =
    may && running?.by === 'hand'
      ? [
          ['5 more minutes', () => go(() => io.setClock(church, Math.min(300, Number(running.minutes) + 5)))],
          ['5 fewer', () => go(() => io.setClock(church, Number(running.minutes) - 5)), Number(running.minutes) <= 5],
          ['They are done', () => go(() => io.stopClock(church))],
        ]
      : may && !running
        ? [[`Start: ${part.title}`, () => go(() => io.startClock(church, part.title, Math.min(300, given)))]]
        : [];
  return (
    <section className={`${CARD} mb-3 space-y-2`} aria-label="Clock and timer" data-testid="service-clock">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="text-lg text-[#1A1815] tabular-nums">{face.time}</span>
        {face.left && (
          <span className="text-lg font-semibold text-[#1A1815] tabular-nums" data-testid="clock-left">
            {face.left} <span className="text-sm font-normal text-[#5A5751]">{face.note}</span>
          </span>
        )}
        <button type="button" className={`${BTN} ml-auto`} onClick={showBig}>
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
      {byPlan && (
        <>
          <p className="text-sm text-[#5A5751]">This follows the service on the wall by itself.</p>
          {along && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={BTN} disabled={busy || !along.back} onClick={() => along.go(along.back.id)}>
                ← Back
              </button>
              <button type="button" className={BTN} disabled={busy || !along.next} onClick={() => along.go(along.next.id)}>
                {along.next ? `Next: ${along.next.title}` : 'This is the last part'} →
              </button>
              <button type="button" className={BTN} disabled={busy} onClick={() => go(() => io.endPlan(church))}>
                End the service on the wall
              </button>
            </div>
          )}
        </>
      )}
      {said && (
        <p role="alert" className="text-sm text-[#7A1F1F]">
          {said}
        </p>
      )}
      {may && <HowItWent rows={past} />}
      {chooseMonitor}
      {big && <ForTheSpeaker face={face} onClose={closeBig} along={along} more={more} busy={busy} />}
    </section>
  );
}
