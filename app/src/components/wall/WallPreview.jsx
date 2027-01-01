// The wall, small, for the person at the controls (DR-2529), and how a picture fits it.
import React, { useEffect, useRef, useState } from 'react';
import WallStage, { goesPast } from './WallStage.jsx';
import { WALL_FITS } from '../WallPicture.jsx';
import { fitSeen, pressSize, sizeSays } from '../../lib/slide-size.js';
import { BTN, ON, keepWordLook } from './wall-look.js';
import WallVideo from './WallVideo.jsx';
import WallFilm from './WallFilm.jsx';
import { wontPlay } from '../../lib/church-wall.js';

const FITS = WALL_FITS.filter((f) => f.key !== 'scroll');

/** `clock`: the wall's own time, so the video here is at the same place as there. `look`: not up yet, so it can be looked through first. */
export default function WallPreview({ scene, picture, label, clock, look = false, children }) {
  const [heard, setHeard] = useState(false);
  const [trouble, setTrouble] = useState(null);
  const film = scene?.kind === 'video' ? scene.video : '';
  useEffect(() => {
    setHeard(false);
    setTrouble(null);
  }, [film]);
  return (
    <div>
      <div className="text-sm font-semibold text-[#1A1815] mb-1">{label}</div>
      <div className="w-full border-2 border-[#1A1815]" style={{ aspectRatio: '16 / 9' }}>
        <WallStage
          scene={scene}
          picture={picture}
          video={
            (scene?.kind === 'film' && <WallFilm scene={scene} picture={picture} />) ||
            (film && (
              <WallVideo
                scene={look ? { ...scene, playing: false } : scene}
                clock={clock}
                quiet={!heard && !look}
                look={look}
                onSays={(i) => i.trouble !== undefined && setTrouble(i.trouble)}
              />
            ))
          }
        />
      </div>
      {film && trouble !== null && (
        <p role="alert" className="text-base font-semibold text-[#7A1F1F] mt-1">
          {wontPlay(trouble)}
        </p>
      )}
      {film && !look && trouble === null && (
        <button type="button" aria-pressed={heard} className={`focus:outline focus:outline-2 mt-2 ${heard ? ON : BTN}`} onClick={() => setHeard((h) => !h)}>
          {heard ? 'Stop the sound on this phone' : 'Hear it on this phone'}
        </button>
      )}
      {children}
    </div>
  );
}

const WORDS = ['welcome', 'word', 'words', 'countdown'];

/** People stand and walk in front of the lower half (DR-2537), so what is read starts above them; the whole screen is one tap. */
function WhereItStands({ scene, onFit }) {
  const picture = scene?.kind === 'picture';
  if (!picture && !WORDS.includes(scene?.kind)) return null;
  const top = picture ? Boolean(scene.high) : !scene.whole;
  const pick = (t) => onFit(picture ? { ...scene, high: t } : { ...scene, whole: !t, past: false });
  return (
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Where it stands on the wall">
      {[
        [true, 'Top half, people in front'],
        [false, 'Whole screen'],
      ].map(([t, name]) => (
        <button key={name} type="button" aria-pressed={top === t} className={`focus:outline focus:outline-2 ${top === t ? ON : BTN}`} onClick={() => pick(t)}>
          {name}
        </button>
      ))}
    </div>
  );
}

/** Every kind of words can be made smaller or bigger, and the small picture shows it at once (DR-2547). */
const SIZES = [0.3, 0.4, 0.5, 0.65, 0.8, 1, 1.25, 1.5, 1.8, 2.2, 2.7, 3.3, 4];
function HowBig({ scene, onFit }) {
  const here = useRef(null);
  const [full, setFull] = useState(null); // the screen that already fills the wall
  const [seen, setSeen] = useState(1);
  // The percent is the size seen, so it follows the drawing as it settles.
  useEffect(() => {
    const wall = here.current?.parentElement;
    if (!wall) return undefined;
    const read = () => setSeen(fitSeen(wall));
    read();
    const eye = new MutationObserver(read);
    eye.observe(wall, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
    return () => eye.disconnect();
  }, [scene?.kind]);
  if (!WORDS.includes(scene?.kind)) return null;
  const now = Number(scene.size) || 1;
  // Bigger may go past the top half (DR-2559). Only the edges of the wall itself stop it, because past them words would be lost.
  const press = (dir) => {
    const fit = fitSeen(here.current?.parentElement);
    const held = dir > 0 && fit < 0.99;
    if (held && (scene.whole || goesPast(scene))) return setFull(scene);
    if (dir < 0) return onFit({ ...scene, size: pressSize(SIZES, now, fit, -1) });
    return onFit({ ...scene, past: true, size: SIZES.find((x) => x > now * fit * 1.04) ?? now });
  };
  return (
    <div ref={here} className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="How big the words are">
      <button type="button" className={`focus:outline focus:outline-2 ${BTN}`} onClick={() => press(-1)}>
        Smaller words
      </button>
      <span role="status" className="text-sm tabular-nums text-[#1A1815]">
        {sizeSays(now * seen)}
      </span>
      <button type="button" className={`focus:outline focus:outline-2 ${BTN}`} onClick={() => press(1)}>
        Bigger words
      </button>
      {full === scene && (
        <span role="status" className="text-sm text-[#1A1815]">
          That fills the wall. Any bigger would lose words.
        </span>
      )}
    </div>
  );
}

export function PictureFit({ scene, onFit, onSlide }) {
  // The next verse stands where this one did, as big as this one was.
  const fitted = (s) => {
    keepWordLook(s);
    onFit(s);
  };
  return (
    <>
      <WhereItStands scene={scene} onFit={fitted} />
      <HowBig scene={scene} onFit={fitted} />
      {!scene?.high && <HowItFits scene={scene} onFit={onFit} onSlide={onSlide} />}
    </>
  );
}

function HowItFits({ scene, onFit, onSlide }) {
  if (scene?.kind !== 'picture') return null;
  const fit = scene.fit || 'soft';
  return (
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="How the picture fits the wall">
      {FITS.map((f) => (
        <button
          key={f.key}
          type="button"
          title={f.note}
          aria-pressed={fit === f.key}
          className={`focus:outline focus:outline-2 ${fit === f.key ? ON : BTN}`}
          onClick={() => onFit({ ...scene, fit: f.key })}
        >
          {f.name}
        </button>
      ))}
      {fit === 'fill' && (
        <label className="flex items-center gap-2 text-sm font-semibold text-[#1A1815]">
          Slide
          <input type="range" min="0" max="100" value={scene.at || 0} onChange={(e) => onSlide({ ...scene, at: Number(e.target.value) })} />
        </label>
      )}
    </div>
  );
}
