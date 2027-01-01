// The computer that IS the wall (DR-2529). It shows what it is told, full screen, with nothing else on it. It holds its own key, so
// nobody has to be signed in on it, and when the internet drops it keeps showing what is up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import LeaveTheWall from './LeaveTheWall.jsx';
import WallStage from './WallStage.jsx';
import WallVideo from './WallVideo.jsx';
import WallFilm from './WallFilm.jsx';
import { filmFor, letFilmsGo } from '../../lib/wall-films.js';
import { filmsOf } from '../../lib/wall-show.js';
import { askTheWall, keepWallKey, nextAsk, pressedHere, readPicture, readPlan, wallBell, wallKey, WALL_WINDOW, wordMoved } from '../../lib/church-wall.js';
import { picturesOf, runTo, sceneAt, stepFrom } from '../../lib/church-wall-plan.js';
import { asData, keepPlan, keptPlan, letGo, pictureFor } from '../../lib/church-wall-kept.js';
import { stepSlide } from '../../lib/project-word.js';
import { countdownFor, nextForWall } from '../../lib/service-clock.js';
import { useScreenAwake } from '../../lib/screen-awake.js';
import { letItFill } from '../../lib/monitors.js';

const LAST = 'church-wall-last';
const SOON = 6 * 3600000;
const last = () => {
  try {
    return JSON.parse(window.localStorage.getItem(LAST) || 'null');
  } catch {
    return null;
  }
};

export default function WallScreen() {
  const [key] = useState(wallKey);
  const [on, setOn] = useState(false); // the one tap that lets a browser fill the screen and play sound
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false); // somebody at this computer wants out (DR-2574)
  const [up, setUp] = useState(() => last() || { version: 0, showing: { kind: 'welcome' } });
  const [pictures, setPictures] = useState({});
  const [films, setFilms] = useState({}); // the church's own videos, kept on this computer (DR-2636)
  const [still, setStill] = useState(false);
  const [plan, setPlan] = useState(keptPlan);
  const [alone, setAlone] = useState(null); // the internet is away: where the service is by this computer's own count
  const pressed = useRef(null); // a key pressed here that the church has not heard of yet
  const [moved, setMoved] = useState(null); // the Word was moved here: { scene, over }, shown until the church's own answer has it (DR-2575)
  const moving = useRef(Promise.resolve());
  const ready = useRef([0, 0]);
  const changed = useRef(Date.now());
  const skew = useRef(0); // the church computer's clock may be wrong: the server's is used
  const said = useRef({});
  const state = useRef({});
  state.current = { up, on, plan, alone, leaving };
  useScreenAwake(on, 'church-wall');

  const now = () => Date.now() + skew.current;
  const ask = useCallback(async () => {
    const { up: was, on: started, plan: held } = state.current;
    if (pressed.current) {
      const p = pressed.current;
      if (!(await pressedHere(key, p.plan, p.part, p.at)).ok) return;
      if (pressed.current === p) pressed.current = null;
    }
    const got = await askTheWall(key, {
      version: was.version,
      sound: started,
      full: !!document.fullscreenElement,
      w: Math.round(window.innerWidth * (window.devicePixelRatio || 1)),
      h: Math.round(window.innerHeight * (window.devicePixelRatio || 1)),
      ready: ready.current[0],
      of: ready.current[1],
      ...(['video', 'film'].includes(was.showing?.kind) ? said.current : {}),
    });
    if (!got.ok) {
      // No answer: what is up stays up, and a service that is running goes on by the plan kept here.
      setAlone((a) => a || { part: was.run?.part, since: new Date(was.run?.since || 0).getTime(), held: was.run?.held, plan: was.run?.plan });
      return;
    }
    if (!got.data) {
      setGone(true);
      return;
    }
    setGone(false);
    setAlone(null);
    setMoved((m) => (m && got.data.version !== m.over && !m.sending ? null : m));
    skew.current = new Date(got.data.at).getTime() - Date.now();
    const load = got.data.run?.load;
    if (load && (load.id !== held?.id || load.version !== held?.version)) {
      const more = await readPlan(key, load.id);
      if (more.ok && more.data) {
        keepPlan(more.data);
        setPlan(more.data);
      }
    }
    if (got.data.version !== was.version || got.data.bell !== was.bell) changed.current = Date.now();
    if (JSON.stringify([got.data.version, got.data.bell, got.data.run]) !== JSON.stringify([was.version, was.bell, was.run])) {
      setUp(got.data);
      try {
        window.localStorage.setItem(LAST, JSON.stringify(got.data));
      } catch {
        /* it is asked for again */
      }
    }
  }, [key]);

  useEffect(() => {
    if (!key) return undefined;
    let timer;
    let over = false;
    const turn = async () => {
      await ask();
      if (over) return;
      const { run } = state.current.up;
      const running = run?.plan && now() - new Date(run.since).getTime() < SOON;
      const due = run?.due ? new Date(run.due.at).getTime() - now() : Infinity;
      timer = setTimeout(turn, Math.max(250, Math.min(nextAsk(running ? 0 : Date.now() - changed.current), due + 50)));
    };
    turn();
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [key, ask]);
  useEffect(() => {
    if (!up.bell) return undefined;
    const bell = wallBell(up.bell, () => {
      changed.current = Date.now();
      ask();
    });
    return () => bell.close();
  }, [up.bell, ask]);

  // The next service's pictures are loaded before the day; the one that is up now goes first.
  const showing = up.showing;
  useEffect(() => {
    let over = false;
    let timer;
    const first = showing?.kind === 'picture' && showing.piece ? [`piece:${showing.piece}`] : [];
    const planned = picturesOf(plan);
    const all = [...new Set([...first, ...planned])];
    const firstFilm = showing?.kind === 'film' ? [showing.piece] : [];
    const plannedFilms = filmsOf(plan);
    const allFilms = [...new Set([...firstFilm, ...plannedFilms])];
    const getFilm = async (piece) => {
      const src = await filmFor(piece, key);
      if (src && !over) setFilms((f) => (f[piece] ? f : { ...f, [piece]: src }));
      return !!src;
    };
    const get = async () => {
      let missing = 0;
      let n = 0;
      for (const f of firstFilm) if (!(await getFilm(f))) missing += 1;
      if (over) return;
      for (const k of all) {
        const got = await pictureFor(k, async () => (k.startsWith('piece:') ? (await readPicture(key, k.slice(6))).data : asData(k.slice(4))));
        if (over) return;
        if (got) {
          setPictures((p) => (p[k] ? p : { ...p, [k]: got }));
          if (planned.includes(k)) n += 1;
        } else missing += 1;
        ready.current = [n, planned.length + plannedFilms.length];
      }
      for (const f of plannedFilms) {
        if (await getFilm(f)) n += 1;
        else missing += 1;
        if (over) return;
        ready.current = [n, planned.length + plannedFilms.length];
      }
      if (missing) timer = setTimeout(get, 5000);
      else {
        letGo(all);
        letFilmsGo(allFilms);
      }
    };
    if (key) get();
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [key, plan, showing?.kind, showing?.piece]);

  // With the internet away, parts that go up by themselves still do, by the plan kept here.
  const [, tick] = useState(0);
  useEffect(() => {
    if (!alone) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 500);
    return () => clearInterval(id);
  }, [alone]);
  const starts = plan ? new Date(plan.starts_at).getTime() : 0;
  let scene = showing;
  let here = null;
  if (alone && plan) {
    const t = now();
    here =
      alone.plan === plan.id && alone.part
        ? alone
        : plan.by_itself && plan.parts[0] && t >= starts && t < starts + SOON / 2
          ? { plan: plan.id, part: plan.parts[0].id, since: starts }
          : null;
    if (here) {
      here = runTo(plan, here, t);
      if (here.part !== up.run?.part || up.run?.plan !== plan.id) scene = sceneAt(plan, here);
    }
  }
  // Before every service the welcome screen counts down to it by itself (DR-2570). Whatever somebody put up is left alone.
  const [service, setService] = useState(null);
  useEffect(() => {
    if (!key) return undefined;
    const get = () => nextForWall(key).then((g) => g.ok && setService(g.data));
    get();
    const id = setInterval(get, 2 * 60000);
    return () => clearInterval(id);
  }, [key]);
  const [, minute] = useState(0);
  const waits = scene?.kind === 'welcome' && !!service;
  useEffect(() => {
    if (!waits) return undefined;
    const id = setInterval(() => minute((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, [waits]);
  if (moved && scene?.kind === 'word') scene = moved.scene;
  const shown = useRef(null);
  shown.current = scene;
  scene = countdownFor(scene, service, now()) || scene;
  const at = useRef(null);
  at.current = here || (up.run?.plan ? up.run : null);

  // One press at a time, in the order they were pressed, so a quick double press moves two.
  const moveWord = useCallback(
    (dir) => {
      moving.current = moving.current.then(async () => {
        const now1 = shown.current;
        const slide = now1?.kind === 'word' ? await stepSlide(now1.slide, dir).catch(() => null) : null;
        if (!slide) return;
        const next = { ...now1, slide };
        const over = state.current.up.version;
        shown.current = next;
        setMoved({ scene: next, over, sending: true }); // it shows now; the church hears of it next
        changed.current = Date.now();
        const got = await wordMoved(key, next);
        setMoved((m) => (m?.scene === next ? { scene: next, over: got.ok && got.data ? got.data - 1 : over, sending: false } : m));
        if (got.ok) ask();
      });
    },
    [key, ask]
  );

  // The booth's own keys: the arrows, the space bar and a clicker move the service along, with or without the internet.
  useEffect(() => {
    if (!on || !key) return undefined;
    const by = { ArrowRight: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, PageUp: -1 };
    const press = (e) => {
      const { plan: p, leaving: asked } = state.current;
      if (!by[e.key] || asked) return; // the space bar presses a button of the way out, and moves nothing
      // A scripture somebody put up goes on, or back, verse by verse (DR-2575). While a plan runs it, the plan moves instead.
      const up1 = state.current.up;
      if (shown.current?.kind === 'word' && !shown.current.slide?.big && (!up1.run?.plan || up1.run.held)) {
        e.preventDefault();
        moveWord(by[e.key]);
        return;
      }
      if (!p) return;
      const t = now();
      const run = at.current?.plan === p.id ? at.current : null;
      const near = Math.abs(t - new Date(p.starts_at).getTime()) < SOON;
      const part = run?.part ? stepFrom(p, run.part, by[e.key]) : by[e.key] > 0 && near ? p.parts[0]?.id : null;
      if (!part) return;
      e.preventDefault();
      pressed.current = { plan: p.id, part, at: t };
      changed.current = Date.now();
      setAlone({ plan: p.id, part, since: t }); // it shows now; the church hears of it next
      ask();
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [on, key, ask, moveWord]);

  useEffect(() => {
    let timer;
    const wake = () => {
      setStill(false);
      clearTimeout(timer);
      timer = setTimeout(() => setStill(true), 2500);
    };
    wake();
    window.addEventListener('pointermove', wake);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, []);

  // Escape is the way out everywhere else. The first one leaves full screen, which the browser does itself; the next one asks.
  useEffect(() => {
    if (!key) return undefined;
    const out = (e) => e.key === 'Escape' && setLeaving((v) => !v);
    window.addEventListener('keydown', out);
    return () => window.removeEventListener('keydown', out);
  }, [key]);

  const start = () => {
    setOn(true);
    try {
      document.documentElement.requestFullscreen?.()?.catch?.(() => {});
    } catch {
      /* it still fills the window */
    }
  };
  // Opened on this monitor from the controls on another one: their press starts it and fills this one (DR-2613).
  useEffect(() => letItFill(() => setOn(true)), []);
  // That window closes on the way out. The church app is still open where it was opened from.
  const goOut = window.name === WALL_WINDOW ? () => window.close() : undefined;
  const home = `${window.location.origin}/lovecorner/app/?view=church&sub=videowall`;
  const box = {
    position: 'fixed',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    textAlign: 'center',
    padding: 24,
    background: '#14110E',
    color: '#FAF8F4',
    fontFamily: '"Fraunces", Georgia, serif',
  };
  const btn = {
    minHeight: 64,
    padding: '0 32px',
    borderRadius: 16,
    border: 0,
    background: '#fff',
    color: '#1A1815',
    fontSize: '1.5rem',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    textDecoration: 'none',
  };
  if (!key || gone) {
    return (
      <div style={box} data-testid="wall-not-connected">
        <h1 style={{ fontSize: '2.5rem', margin: 0 }}>{gone ? 'This computer was taken off the wall' : 'This computer is not the wall yet'}</h1>
        <p style={{ fontSize: '1.375rem', margin: 0 }}>Open Video Wall in the church app on this computer, then press Make this computer the wall.</p>
        <a href={home} style={btn} onClick={() => gone && keepWallKey('')}>
          Open Video Wall
        </a>
      </div>
    );
  }
  if (!on) {
    return (
      <div style={box} data-testid="wall-start">
        <h1 style={{ fontSize: '3rem', margin: 0 }}>The wall is ready</h1>
        <p style={{ fontSize: '1.375rem', margin: 0 }}>
          Drag this window to the wall if it is on another screen. Then press Start once, so the picture can fill it and the sound can play.
        </p>
        <button type="button" style={btn} onClick={start} autoFocus>
          Start the wall
        </button>
        <button type="button" style={{ ...btn, background: 'transparent', color: '#FAF8F4', border: '2px solid #FAF8F4' }} onClick={() => setLeaving(true)}>
          Leave the wall
        </button>
        {leaving && <LeaveTheWall home={home} go={goOut} onStay={() => setLeaving(false)} />}
      </div>
    );
  }
  const s = scene;
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', cursor: still ? 'none' : 'default' }} data-testid="wall-screen" data-version={up.version}>
      <WallStage
        scene={s}
        picture={s.kind === 'picture' ? pictures[s.piece ? `piece:${s.piece}` : `src:${s.src}`] || s.src || '' : ''}
        clock={now}
        video={
          (s.kind === 'film' && (
            <WallFilm
              scene={s}
              src={films[s.piece] || ''}
              clock={now}
              onSays={(i) => {
                said.current = { v: s.piece, t: Math.round(i.currentTime), long: Math.round(i.duration), state: i.playerState };
              }}
            />
          )) ||
          (s.kind === 'video' && (
            <WallVideo
              scene={s}
              clock={now}
              onSays={(i) => {
                const was = said.current.v === s.video ? said.current : {}; // what the last video said is not about this one
                said.current = {
                  v: s.video,
                  t: Math.round(i.currentTime ?? was.t ?? 0),
                  long: Math.round(i.duration ?? was.long ?? 0),
                  state: i.playerState ?? was.state,
                  ...((i.trouble ?? was.trouble) ? { trouble: i.trouble ?? was.trouble } : {}),
                };
              }}
            />
          ))
        }
      />
      {!still && !leaving && (
        <div style={{ position: 'fixed', right: 16, bottom: 16, display: 'flex', gap: 12 }}>
          {!document.fullscreenElement && (
            <button type="button" onClick={start} style={{ ...btn, minHeight: 44, fontSize: '1rem', padding: '0 16px' }}>
              Full screen
            </button>
          )}
          <button type="button" onClick={() => setLeaving(true)} style={{ ...btn, minHeight: 44, fontSize: '1rem', padding: '0 16px' }}>
            Leave the wall
          </button>
        </div>
      )}
      {leaving && <LeaveTheWall home={home} go={goOut} onStay={() => setLeaving(false)} />}
    </div>
  );
}
