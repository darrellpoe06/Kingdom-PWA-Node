// What the wall shows, drawn the same on the wall and in the small picture at the controls (DR-2529). Every size is a share of its own
// box, so a preview is the wall made small and never a different drawing.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cssForVoice } from '../../lib/scripture-voices.js';
import { DARK_VOICES } from '../WordSlide.jsx';
import { leftUntil } from '../../lib/church-wall.js';

const SERIF = '"Fraunces", Georgia, serif';
const FIT = { soft: 'contain', black: 'contain', fill: 'cover', move: 'cover', stretch: 'fill' };
export const LOOKS = Object.freeze({
  dark: { name: 'Black', back: '#14110E', ink: '#FAF8F4', second: '#E8C66A' },
  wine: { name: 'Wine', back: 'linear-gradient(135deg, #4A0D12, #1A0506)', ink: '#FFFFFF', second: '#F2CF77' },
  night: { name: 'Purple', back: 'linear-gradient(135deg, #2B0B45, #0C0618)', ink: '#FFFFFF', second: '#F2CF77' },
  light: { name: 'White', back: '#FFFFFF', ink: '#1A1815', second: '#7A1F1F' },
});

// WORDS STAND ABOVE THE PEOPLE (DR-2537). Darrell 2026-12-30: "a human's going to be walking in front of the screen and they're going to
// walk through the words... The top half of the screen needs to be the content. The bottom half could be the logos." So whatever has to
// be read is kept in the top half, and the church's seal stands below, where somebody walking past it takes nothing away.
export const WORDS_END = 52; // the share of the wall's height, from the top, that words may use

function Seal({ tall }) {
  return (
    <img
      src="/lovecorner-seal.svg"
      alt=""
      data-testid="wall-seal"
      style={{
        position: 'absolute',
        left: '50%',
        bottom: '4cqh',
        transform: 'translateX(-50%)',
        height: `${tall}cqh`,
        width: `${tall}cqh`,
        objectFit: 'cover',
        borderRadius: '50%',
      }}
    />
  );
}

/** As large as asked, and drawn smaller until all of it shows, in the top half. */
function Fitted({ watch, whole, children, style }) {
  const box = useRef(null);
  const [fit, setFit] = useState(1);
  useEffect(() => setFit(1), [watch, whole]);
  useLayoutEffect(() => {
    const el = box.current;
    if (el && el.scrollHeight > el.clientHeight + 1 && fit > 0.25) setFit((f) => f * 0.93);
  }, [fit, watch, whole]);
  return (
    <div
      ref={box}
      data-testid="wall-words"
      style={{
        position: 'absolute',
        inset: whole ? '6cqh 6cqw' : `5cqh 5cqw ${100 - WORDS_END}cqh`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'safe center',
        overflow: 'hidden',
        '--fit': fit,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
const size = (share) => `calc(${share}cqh * var(--fit, 1) * var(--ask, 1))`;

function Countdown({ s, look, clock }) {
  const [now, setNow] = useState(clock);
  const read = useRef(clock);
  read.current = clock;
  useEffect(() => {
    const id = setInterval(() => setNow(read.current()), 250);
    return () => clearInterval(id);
  }, []);
  const left = leftUntil(s.until, now);
  return (
    <Fitted whole={s.whole} watch={`${s.title}${s.done}`} style={{ alignItems: 'center', textAlign: 'center' }}>
      {s.title && <div style={{ fontSize: size(9), color: look.second, fontWeight: 600 }}>{s.title}</div>}
      <div
        role="timer"
        style={{
          fontSize: size(!left ? 20 : left.length > 8 ? 17 : 34),
          fontWeight: 700,
          whiteSpace: left ? 'nowrap' : undefined,
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {left || s.done || 'Now'}
      </div>
    </Fitted>
  );
}

/** `picture`: the address of the picture to draw. `video`: what to draw where a video goes (the wall gives the player; a preview its cover). */
export default function WallStage({ scene, picture = '', video = null, style, clock = Date.now }) {
  const s = scene || { kind: 'welcome' };
  const look = LOOKS[s.look] || LOOKS.dark;
  let body;
  if (s.kind === 'picture') {
    const fit = FIT[s.fit] ? s.fit : 'soft';
    body = picture && (
      <>
        {(fit === 'soft' || s.high) && (
          <img
            src={picture}
            alt=""
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '-6%',
              width: '112%',
              height: '112%',
              maxWidth: 'none',
              objectFit: 'cover',
              filter: 'blur(4cqh) brightness(.55)',
            }}
          />
        )}
        <img
          src={picture}
          alt={s.title || 'Picture'}
          data-testid="wall-stage-picture"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: s.high ? `${WORDS_END + 6}%` : '100%',
            maxWidth: 'none',
            objectFit: s.high ? 'contain' : FIT[fit],
            objectPosition: fit === 'fill' ? `${s.at ?? 0}% ${s.at ?? 0}%` : '50% 50%',
            animation: fit === 'move' && !s.high ? 'wall-pic-move 40s ease-in-out infinite alternate' : undefined,
          }}
        />
      </>
    );
  } else if (s.kind === 'video') {
    body = video;
  } else if (s.kind === 'word') {
    const slide = s.slide || {};
    body = (
      <Fitted whole={s.whole} watch={`${JSON.stringify(slide)}${s.size || 1}`} style={DARK_VOICES}>
        <div style={{ fontSize: size(6.5), color: '#C9D9A6', fontWeight: 600, marginBottom: '2cqh' }}>
          {slide.title} <span style={{ fontSize: '0.5em', color: '#CFC9BD' }}>{[slide.edition, slide.indexLabel].filter(Boolean).join(' · ')}</span>
        </div>
        <p style={{ margin: 0, fontSize: size(10.5), lineHeight: 1.26, overflowWrap: 'break-word' }}>
          {(slide.verses || []).map((x) => (
            <span key={x.v}>
              <sup style={{ fontSize: '0.45em', color: '#C9D9A6', marginRight: '0.25em' }}>{x.v}</sup>
              {(x.parts || []).map((p, i) => (
                <span key={i} style={p.voice ? cssForVoice(p.voice) : undefined}>
                  {p.text}
                </span>
              ))}{' '}
            </span>
          ))}
        </p>
      </Fitted>
    );
  } else if (s.kind === 'words') {
    body = (
      <Fitted whole={s.whole} watch={`${s.title}${s.body}${s.size}`} style={{ alignItems: 'center', textAlign: 'center' }}>
        {s.title && <div style={{ fontSize: size(s.body ? 13 : 18), fontWeight: 700, lineHeight: 1.1, color: s.body ? look.second : look.ink }}>{s.title}</div>}
        {s.body && (
          <p
            style={{
              margin: s.title ? '3cqh 0 0' : 0,
              fontSize: size(9),
              lineHeight: 1.3,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'break-word',
              maxWidth: '100%',
            }}
          >
            {s.body}
          </p>
        )}
      </Fitted>
    );
  } else if (s.kind === 'countdown') {
    body = <Countdown s={s} look={look} clock={clock} />;
  } else if (s.kind === 'welcome') {
    body = (
      <Fitted whole={s.whole} watch="welcome" style={{ alignItems: 'center', textAlign: 'center' }}>
        {s.whole && (
          <img src="/lovecorner-seal.svg" alt="" style={{ height: '34cqh', width: '34cqh', objectFit: 'cover', borderRadius: '50%', marginBottom: '4cqh' }} />
        )}
        <div style={{ fontSize: size(11), fontWeight: 700, lineHeight: 1.1, textWrap: 'balance' }}>The Church of the Living God</div>
        <div style={{ fontSize: size(9), color: LOOKS.dark.second, fontStyle: 'italic' }}>The Love Corner</div>
      </Fitted>
    );
  }
  const seal = !s.whole && { welcome: 40, words: 26, countdown: 26, word: 20 }[s.kind];
  const plain = s.kind === 'words' || s.kind === 'countdown';
  return (
    <div
      data-testid="wall-stage"
      data-kind={s.kind}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        containerType: 'size',
        fontFamily: SERIF,
        background: s.kind === 'black' || s.kind === 'video' ? '#000' : plain ? look.back : '#14110E',
        color: plain ? look.ink : '#FAF8F4',
        '--ask': Number(s.size) || 1,
        ...style,
      }}
    >
      {body}
      {seal && <Seal tall={seal} />}
    </div>
  );
}
