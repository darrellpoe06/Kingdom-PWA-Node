// The computer that IS the wall (DR-2529). It shows what it is told, full screen, with nothing else on it. It holds its own key, so
// nobody has to be signed in on it, and when the internet drops it keeps showing what is up.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import WallStage from './WallStage.jsx';
import WallVideo from './WallVideo.jsx';
import { askTheWall, keepWallKey, nextAsk, readPicture, wallBell, wallKey } from '../../lib/church-wall.js';
import { useScreenAwake } from '../../lib/screen-awake.js';

const LAST = 'church-wall-last';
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
  const [up, setUp] = useState(() => last() || { version: 0, showing: { kind: 'welcome' } });
  const [pictures, setPictures] = useState({});
  const [still, setStill] = useState(false);
  const changed = useRef(Date.now());
  const skew = useRef(0); // the church computer's clock may be wrong: the server's is used
  const said = useRef({});
  const state = useRef({});
  state.current = { up, on };
  useScreenAwake(on, 'church-wall');

  const ask = useCallback(async () => {
    const { up: was, on: started } = state.current;
    const got = await askTheWall(key, {
      version: was.version,
      sound: started,
      full: !!document.fullscreenElement,
      w: Math.round(window.innerWidth * (window.devicePixelRatio || 1)),
      h: Math.round(window.innerHeight * (window.devicePixelRatio || 1)),
      ...(was.showing?.kind === 'video' ? said.current : {}),
    });
    if (!got.ok) return; // no answer: what is up stays up
    if (!got.data) {
      setGone(true);
      return;
    }
    setGone(false);
    skew.current = new Date(got.data.at).getTime() - Date.now();
    if (got.data.version !== was.version || got.data.bell !== was.bell) {
      changed.current = Date.now();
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
      if (!over) timer = setTimeout(turn, nextAsk(Date.now() - changed.current));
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

  // A kept picture is asked for once and held.
  const piece = up.showing?.kind === 'picture' ? up.showing.piece : '';
  useEffect(() => {
    if (!piece || pictures[piece]) return undefined;
    let over = false;
    let timer;
    const get = async () => {
      const got = await readPicture(key, piece);
      if (over) return;
      if (got.ok && got.data) setPictures((p) => ({ ...p, [piece]: got.data }));
      else timer = setTimeout(get, 3000);
    };
    get();
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [piece, key, pictures]);

  useEffect(() => {
    let timer;
    const wake = () => {
      setStill(false);
      clearTimeout(timer);
      timer = setTimeout(() => setStill(true), 2500);
    };
    wake();
    window.addEventListener('pointermove', wake);
    window.addEventListener('keydown', wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('keydown', wake);
    };
  }, []);

  const start = () => {
    setOn(true);
    try {
      document.documentElement.requestFullscreen?.()?.catch?.(() => {});
    } catch {
      /* it still fills the window */
    }
  };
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
      </div>
    );
  }
  const s = up.showing;
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', cursor: still ? 'none' : 'default' }} data-testid="wall-screen" data-version={up.version}>
      <WallStage
        scene={s}
        picture={s.kind === 'picture' ? pictures[s.piece] || s.src || '' : ''}
        video={
          s.kind === 'video' && (
            <WallVideo
              scene={s}
              clock={() => Date.now() + skew.current}
              onSays={(i) =>
                (said.current = {
                  t: Math.round(i.currentTime ?? said.current.t ?? 0),
                  long: Math.round(i.duration ?? said.current.long ?? 0),
                  state: i.playerState ?? said.current.state,
                })
              }
            />
          )
        }
      />
      {!still && !document.fullscreenElement && (
        <button type="button" onClick={start} style={{ ...btn, minHeight: 44, fontSize: '1rem', padding: '0 16px', position: 'fixed', right: 16, bottom: 16 }}>
          Full screen
        </button>
      )}
    </div>
  );
}
