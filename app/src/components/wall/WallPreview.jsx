// The wall, small, for the person at the controls (DR-2529), and how a picture fits it.
import React, { useRef } from 'react';
import WallStage from './WallStage.jsx';
import { WALL_FITS } from '../WallPicture.jsx';
import { fitSeen, pressSize, sizeSays } from '../../lib/slide-size.js';
import { BTN, ON, cover, keepWordLook } from './wall-look.js';

const FITS = WALL_FITS.filter((f) => f.key !== 'scroll');

export default function WallPreview({ scene, picture, label, children }) {
  return (
    <div>
      <div className="text-sm font-semibold text-[#1A1815] mb-1">{label}</div>
      <div className="w-full border-2 border-[#1A1815]" style={{ aspectRatio: '16 / 9' }}>
        <WallStage
          scene={scene}
          picture={picture}
          video={
            scene?.kind === 'video' && (
              <img src={cover(scene.video)} alt={scene.title || 'The video'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )
          }
        />
      </div>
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
  const pick = (t) => onFit(picture ? { ...scene, high: t } : { ...scene, whole: !t });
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
const SIZES = [0.3, 0.4, 0.5, 0.65, 0.8, 1, 1.25, 1.5, 1.8];
function HowBig({ scene, onFit }) {
  const here = useRef(null);
  if (!WORDS.includes(scene?.kind)) return null;
  const now = Number(scene.size) || 1;
  const press = (dir) => onFit({ ...scene, size: pressSize(SIZES, now, fitSeen(here.current?.parentElement), dir) });
  return (
    <div ref={here} className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="How big the words are">
      <button type="button" className={`focus:outline focus:outline-2 ${BTN}`} onClick={() => press(-1)}>
        Smaller words
      </button>
      <span role="status" className="text-sm tabular-nums text-[#1A1815]">
        {sizeSays(now)}
      </span>
      <button type="button" className={`focus:outline focus:outline-2 ${BTN}`} onClick={() => press(1)}>
        Bigger words
      </button>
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
