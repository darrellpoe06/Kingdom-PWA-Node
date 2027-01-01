// Watch a planned service before the day (DR-2530): the wall as it will be, at the day and times planned. Nothing goes on the real wall.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import WallStage from './WallStage.jsx';
import WallVideo from './WallVideo.jsx';
import WallFilm from './WallFilm.jsx';
import { filmFor } from '../../lib/wall-films.js';
import { sceneAt, timed } from '../../lib/church-wall-plan.js';
import { videoAt } from '../../lib/church-wall.js';
import { BTN, CARD, MAIN, ON, cover } from './wall-look.js';

const SPEEDS = [1, 10, 60];
const when = (ms) =>
  new Date(ms).toLocaleString([], { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' });
const hour = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export default function WatchPlan({ plan, pictureOf, onClose }) {
  const rows = useMemo(() => timed(plan, true), [plan]);
  const start = rows[0]?.at || 0;
  const last = rows[rows.length - 1];
  const end = last ? last.at + Math.max(1, Number(last.minutes) || 0) * 60000 : 0;
  const [t, setT] = useState(start);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const screen = useRef(null);
  const real = useRef(0);
  const clock = useRef(() => start);
  clock.current = () => (playing ? Math.min(end, t + (Date.now() - real.current) * speed) : t);
  // The moment is counted from the real clock, so a busy phone does not run slow.
  useEffect(() => {
    if (!playing) return undefined;
    real.current = Date.now();
    const id = setInterval(() => {
      const now = clock.current();
      real.current = Date.now();
      setT(now);
      if (now >= end) setPlaying(false);
    }, 250);
    return () => clearInterval(id);
  }, [playing, speed, end]);
  const go = (ms) => {
    real.current = Date.now();
    setT(ms);
  };
  const here = [...rows].reverse().find((r) => r.at <= t) || rows[0];
  const n = rows.indexOf(here);
  // A part with nothing chosen shows the one before it, which began when its own part did.
  const from =
    rows
      .slice(0, n + 1)
      .reverse()
      .find((r) => r.scene) || here;
  const scene = here ? sceneAt(plan, { part: here.id, since: from.at }) : { kind: 'welcome' };
  // The church's own video is read here too, so it is seen moving before the day (DR-2636).
  const piece = scene.kind === 'film' ? scene.piece : '';
  const [film, setFilm] = useState({});
  useEffect(() => {
    if (piece) filmFor(piece).then((src) => setFilm({ piece, src: src || '' }));
  }, [piece]);
  if (!here) return null;
  const video = scene.kind === 'video' && (playing ? scene : { ...scene, playing: false, from: videoAt(scene, t), since: null });
  return (
    <div className={`${CARD} space-y-3`} role="region" aria-label="Watch it before the day">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 text-base font-semibold text-[#1A1815] tabular-nums">{when(t)}</p>
        <button type="button" className={BTN} onClick={onClose}>
          Close
        </button>
      </div>
      <p className="text-sm text-[#5A5751]">Only you see this. Nothing goes on the wall.</p>
      <div ref={screen} className="w-full border-2 border-[#1A1815] bg-black" style={{ aspectRatio: '16 / 9' }} data-testid="watch-stage">
        <WallStage
          scene={scene}
          picture={pictureOf(scene)}
          clock={() => clock.current()}
          video={
            (piece && (
              <WallFilm scene={{ ...scene, playing }} src={film.piece === piece ? film.src : ''} picture={pictureOf(scene)} clock={() => clock.current()} />
            )) ||
            (video &&
              (speed === 1 ? (
                <WallVideo scene={video} clock={() => clock.current()} />
              ) : (
                <img src={cover(scene.video)} alt={scene.title || 'The video'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )))
          }
        />
      </div>
      <p className="text-base text-[#1A1815]" aria-live="polite">
        {here.title}
        {here.scene ? '' : ' (nothing chosen: what was up stays up)'}
      </p>
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" className={BTN} disabled={n < 1} onClick={() => go(rows[n - 1].at)}>
          Part before
        </button>
        <button
          type="button"
          className={MAIN}
          onClick={() => {
            if (!playing && t >= end) go(start);
            setPlaying(!playing);
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className={BTN} disabled={n >= rows.length - 1} onClick={() => go(rows[n + 1].at)}>
          Next part
        </button>
        {SPEEDS.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={speed === x}
            className={`focus:outline focus:outline-2 ${speed === x ? ON : BTN}`}
            onClick={() => setSpeed(x)}
          >
            {x === 1 ? 'Real speed' : `${x} times faster`}
          </button>
        ))}
        <button type="button" className={BTN} onClick={() => screen.current?.requestFullscreen?.()?.catch?.(() => {})}>
          Fill my screen
        </button>
      </div>
      <input
        type="range"
        className="w-full min-h-[44px]"
        aria-label="Where in the service"
        aria-valuetext={`${hour(t)}, ${here.title}`}
        min={start}
        max={end}
        step={1000}
        value={t}
        onChange={(e) => go(Number(e.target.value))}
      />
    </div>
  );
}
