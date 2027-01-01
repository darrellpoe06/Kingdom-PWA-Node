// SermonPoints: the points of a message, under its picture, across the whole card (DR-2425).
//
// Darrell 2026-12-27: "make it so it looks good, feels good" and never the number twice. One number,
// the point, then its verses on a line of their own, each opening right there. His own outline comes
// first; the recording is only listened to when he sent none, and the card says which one it is.
import React from 'react';
import VerseChips from './VerseChips.jsx';
import { sayPoint } from '../lib/sermon-points.js';
import { hearAt, mmss } from '../lib/service-finds.js';

const SERIF = { fontFamily: '"Fraunces", serif' };
const BTN =
  'text-sm px-3 min-h-[44px] border border-[#5A6E3D] text-[#5A6E3D] hover:bg-[#5A6E3D] hover:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export const FROM = Object.freeze({
  prep: 'From the outline Bishop Gwin sent in.',
  transcript: 'Heard in the recording. He did not send an outline for this one yet, so a point may be missing.',
  harvest: 'Heard in the recording. He did not send an outline for this one yet, so a point may be missing.',
});

export function PointsButton({ bundle, open, onToggle }) {
  const n = bundle && bundle.points ? bundle.points.length : 0;
  if (!n) return null;
  return (
    <button type="button" onClick={onToggle} aria-expanded={open} className={BTN} style={SERIF}>
      {open ? 'Hide the points' : `${n} ${n === 1 ? 'point' : 'points'}`}
    </button>
  );
}

/** `videoId`: where a point that carries its second can be heard. The app's own player opens it (DR-2643). */
export default function SermonPoints({ bundle, videoId = '' }) {
  const points = (bundle && bundle.points) || [];
  if (!points.length) return null;
  return (
    <div className="mt-3 border-t border-[#E8E4DC] pt-3" data-testid="sermon-points">
      <ol className="list-none p-0 m-0 space-y-4">
        {points.map((p, i) => (
          <li key={`${i}-${p.text.slice(0, 16)}`} className="flex gap-3">
            <span
              aria-hidden="true"
              className="shrink-0 w-8 h-8 rounded-full bg-[#5A6E3D] text-white text-base font-semibold inline-flex items-center justify-center tabular-nums"
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-lg leading-snug font-semibold text-[#1A1815] m-0" style={SERIF}>
                {sayPoint(p.text)}
              </p>
              {(p.subpoints || []).length > 0 && (
                <ul className="list-none p-0 mt-1 space-y-1">
                  {p.subpoints.map((s) => (
                    <li key={`${s.label}-${s.text.slice(0, 12)}`} className="text-base text-[#1A1815]" style={SERIF}>
                      {s.label ? <span className="font-semibold text-[#5A6E3D] mr-1.5">{s.label}.</span> : null}
                      {sayPoint(s.text)}
                    </li>
                  ))}
                </ul>
              )}
              {videoId && Number.isFinite(p.at) && (
                <a
                  href={hearAt(videoId, p.at)}
                  aria-label={`Hear it at ${mmss(p.at)}: ${sayPoint(p.text)}`}
                  className="inline-flex items-center min-h-[44px] text-sm underline text-[#5A6E3D] focus:outline focus:outline-2 focus:outline-[#B85838]"
                >
                  Hear it at {mmss(p.at)}
                </a>
              )}
              <VerseChips className="mt-2" refs={[...new Set([...(p.scriptures || []), ...(p.subpoints || []).flatMap((s) => s.scriptures || [])])]} />
            </div>
          </li>
        ))}
      </ol>
      <p className="text-xs text-[#5A5751] mt-3 mb-0" style={SERIF}>
        {FROM[bundle.source] || ''}
      </p>
    </div>
  );
}
