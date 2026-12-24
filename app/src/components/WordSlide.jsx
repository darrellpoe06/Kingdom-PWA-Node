// =============================================================================
// WordSlide — the Word itself, filling the room's screen (DR-2268)
// =============================================================================
// Nothing but the reference, the words, and who is speaking. Red is the Father,
// the Son and the Holy Spirit (DR-0099), in the shade that reads on near-black.
// Every size rides --slide-scale, the speaker's own A-/A+ dial (DR-0451).
import React from 'react';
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
const size = (clamp) => `calc(${clamp} * var(--slide-scale, 1))`;

export default function WordSlide({ slide }) {
  return (
    <div data-testid="word-slide" style={{ maxWidth: 1500, margin: '0 auto', width: '100%', ...DARK_VOICES }}>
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
