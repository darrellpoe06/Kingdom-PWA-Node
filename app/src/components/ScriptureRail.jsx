// The running list of scriptures at the right of the wall, where the one speaking mostly stands (Darrell 2026-07-19, 2026-12-30).
import React from 'react';

const SLIDE_FS = (clampExpr) => `calc(${clampExpr} * var(--slide-scale, 1))`;

export default function ScriptureRail({ slide }) {
  // The running "Scriptures so far" rail (Darrell 2026-07-19): every reference cited up
  // to THIS slide, with the lesson's total; the current slide's own references glow.
  const soFar = Array.isArray(slide.scripturesSoFar) ? slide.scripturesSoFar : [];
  const scriptureTotal = (slide && slide.scripturesTotal) || soFar.length;
  const currentRefs = new Set([
    ...(slide && Array.isArray(slide.citedRefs) ? slide.citedRefs : []),
    ...String((slide && slide.anchorRef) || '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean),
  ]);
  const RAIL_MAX = 16;
  const railShown = soFar.slice(-RAIL_MAX);
  const railHidden = soFar.length - railShown.length;
  return (
    <aside style={{ flex: '0 0 clamp(150px, 20vw, 300px)', alignSelf: 'stretch', borderLeft: '2px solid #4A453D', paddingLeft: 'clamp(14px, 1.4vw, 22px)' }}>
      <div
        style={{
          fontSize: SLIDE_FS('clamp(11px, 1.1vw, 15px)'),
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          color: '#EBA77E',
          marginBottom: 'clamp(10px, 1.2vw, 16px)',
        }}
      >
        Scriptures · {soFar.length}
        {scriptureTotal > soFar.length ? ` of ${scriptureTotal}` : ''}
      </div>
      {railHidden > 0 && (
        <div
          style={{
            fontSize: SLIDE_FS('clamp(11px, 1.1vw, 15px)'),
            color: '#CFC9BD',
            fontFamily: '"JetBrains Mono", monospace',
            marginBottom: 'clamp(6px, 0.8vw, 10px)',
          }}
        >
          +{railHidden} earlier
        </div>
      )}
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'clamp(6px, 0.8vw, 11px)' }}>
        {railShown.map((r, i) => (
          <li
            key={`${r}-${i}`}
            style={{
              fontSize: SLIDE_FS('clamp(13px, 1.3vw, 19px)'),
              lineHeight: 1.25,
              fontFamily: '"JetBrains Mono", monospace',
              color: currentRefs.has(r) ? '#C9D9A6' : '#CFC9BD',
              fontWeight: currentRefs.has(r) ? 700 : 400,
            }}
          >
            {r}
          </li>
        ))}
      </ol>
    </aside>
  );
}
