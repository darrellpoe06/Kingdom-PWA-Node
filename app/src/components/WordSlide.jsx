// =============================================================================
// WordSlide — the Word itself, filling the room's screen (DR-2268)
// =============================================================================
// Nothing but the reference, the words, and who is speaking. Red is the Father,
// the Son and the Holy Spirit (DR-0099), in the shade that reads on near-black.
// Every size rides --slide-scale, the speaker's own A-/A+ dial (DR-0451).
import React, { useRef } from 'react';
import { useFit } from '../lib/slide-fit.js';
import { cssForVoice } from '../lib/scripture-voices.js';

// The dark-page shades, set here because the audience window carries no theme.
export const DARK_VOICES = {
  '--voice-red': '#FF6161',
  '--voice-prophet': '#7FB2F5',
  '--voice-wisdom': '#7CC583',
  '--voice-mary': '#C99BF0',
  '--voice-woman': '#F08CB4',
  '--voice-cold': '#A9A3C4',
};
const size = (clamp) => `calc(${clamp} * var(--slide-scale, 1) * var(--fit, 1))`;

export default function WordSlide({ slide }) {
  const box = useRef(null);
  const fit = useFit(box, `${slide.title}|${slide.edition}|${slide.slideScale || ''}`);
  // A title or a few words somebody typed (DR-2540): the words themselves, as large as the Word.
  if (slide.big)
    return (
      <div ref={box} data-testid="word-slide" style={{ maxWidth: 'max(1500px, 94vw)', margin: '0 auto', width: '100%', '--fit': fit }}>
        <h1
          style={{
            margin: 0,
            fontWeight: 600,
            fontSize: size('clamp(36px, 6.4vw, 120px)'),
            lineHeight: 1.12,
            overflowWrap: 'break-word',
            whiteSpace: 'pre-line',
          }}
        >
          {slide.title}
        </h1>
      </div>
    );
  return (
    <div ref={box} data-testid="word-slide" style={{ maxWidth: 'max(1500px, 94vw)', margin: '0 auto', width: '100%', '--fit': fit, ...DARK_VOICES }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: '0.6em',
          marginBottom: 'clamp(14px, 2vw, 32px)',
          fontSize: size('clamp(22px, 3vw, 48px)'),
        }}
      >
        <h1 style={{ fontSize: 'inherit', fontWeight: 600, margin: 0, color: '#C9D9A6' }}>{slide.title}</h1>
        <span style={{ fontSize: '0.5em', color: '#CFC9BD' }}>
          {slide.edition}
          {slide.indexLabel ? ` · ${slide.indexLabel}` : ''}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: size('clamp(28px, 4.6vw, 78px)'), lineHeight: 1.28, overflowWrap: 'break-word' }}>
        {(slide.verses || []).map((x) => (
          <span key={x.v}>
            <sup style={{ fontSize: '0.45em', color: '#C9D9A6', marginRight: '0.25em' }}>{x.v}</sup>
            {x.parts.map((p, i) => (
              <span key={i} style={p.voice ? cssForVoice(p.voice) : undefined}>
                {p.text}
              </span>
            ))}{' '}
          </span>
        ))}
      </p>
    </div>
  );
}
