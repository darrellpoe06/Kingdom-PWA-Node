// The running list of scriptures at the right of the wall, where the one speaking mostly stands (Darrell 2026-07-19, 2026-12-30).
import React from 'react';
import { refLines } from '../lib/ref-lines.js';

const SLIDE_FS = (clampExpr) => `calc(${clampExpr} * var(--slide-scale, 1) * var(--room-fit, 1))`;

export default function ScriptureRail({ slide }) {
  // The running "Scriptures so far" rail (Darrell 2026-07-19): every reference cited up
  // to THIS slide, with the lesson's total; the current slide's own references glow.
  const soFar = Array.isArray(slide.scripturesSoFar) ? slide.scripturesSoFar : [];
  // A chapter is one line, and the count is of lines, so the number is what is seen (DR-2550).
  const lines = refLines(soFar);
  // A second screen still on last week's app is sent no list of all, only their number.
  const total = slide.scripturesAll ? refLines([...soFar, ...slide.scripturesAll]).length : Number(slide.scripturesTotal) || 0;
  const currentRefs = new Set([
    ...(slide && Array.isArray(slide.citedRefs) ? slide.citedRefs : []),
    ...String((slide && slide.anchorRef) || '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean),
  ]);
  const RAIL_MAX = 16;
  const railShown = lines.slice(-RAIL_MAX);
  const railHidden = lines.length - railShown.length;
  return (
    <aside style={{ flex: '0 0 clamp(150px, 20vw, 300px)', alignSelf: 'stretch', borderLeft: '2px solid #4A453D', paddingLeft: 'clamp(14px, 1.4vw, 22px)' }}>
      <div
        style={{
          fontSize: SLIDE_FS('clamp(11px, 1.1vw, 15px)'),
          letterSpacing: '0.08em',
          whiteSpace: 'nowrap',
          textTransform: 'uppercase',
          color: '#EBA77E',
          marginBottom: 'clamp(10px, 1.2vw, 16px)',
        }}
      >
        Scriptures · {lines.length}
        {total > lines.length ? ` of ${total}` : ''}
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
        {railShown.map(({ text, refs }) => (
          <li
            key={text}
            style={{
              fontSize: SLIDE_FS('clamp(13px, 1.3vw, 19px)'),
              lineHeight: 1.25,
              fontFamily: '"JetBrains Mono", monospace',
              color: refs.some((r) => currentRefs.has(r)) ? '#C9D9A6' : '#CFC9BD',
              fontWeight: refs.some((r) => currentRefs.has(r)) ? 700 : 400,
            }}
          >
            {text}
          </li>
        ))}
      </ol>
    </aside>
  );
}
