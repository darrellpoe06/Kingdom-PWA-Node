// =============================================================================
// use-cloud-word-follow — the house voice lights each word too (DR-2027)
// =============================================================================
// Darrell 2026-12-17: the voice reads every word and the highlight jumps past
// them. The house voice's clip has no word timings, so the reader lit a whole
// sentence per piece and never a word; only the device voice's word marks moved
// the word highlight. Here the word is found from how far through the piece's
// audio the voice is (clip-queue's onWithin), over the sentence's letters. It
// only moves forward inside a sentence. A pace estimate, not an audio timing.
import { useEffect, useRef } from 'react';
import { wordRangeIn, highlightWord, charIndexAtFraction } from './read-follow.js';

/** The span of the follow map that the piece now playing speaks, or null. */
export function spokenSpan(f, local) {
  if (!f || !f.follow) return null;
  const span = f.spans ? f.spans[local] : (f.follow.segments ? f.follow.segments[f.base + local] : null);
  return span && span.end > span.start ? span : null;
}

export function useCloudWordFollow({ cloudWithin, isReading, deviceRead, followRef, pieceOffsetRef, prefsRef }) {
  const lastRef = useRef({ idx: -1, at: -1 });
  useEffect(() => {
    const f = followRef.current;
    if (!isReading || deviceRead || !f || !f.wordable || !cloudWithin || cloudWithin.piece < 0) return;
    if (prefsRef.current && prefsRef.current.highlight === 'off') return;
    const local = (pieceOffsetRef.current || 0) + cloudWithin.piece;
    const span = spokenSpan(f, local);
    if (!span) return;
    const at = charIndexAtFraction(f.follow.text.slice(span.start, span.end), cloudWithin.f);
    const last = lastRef.current;
    if (at < 0 || (last.idx === local && at <= last.at)) return;
    lastRef.current = { idx: local, at };
    const r = wordRangeIn(f.follow, span, at);
    if (r) highlightWord(r);
  }, [cloudWithin, isReading, deviceRead, followRef, pieceOffsetRef, prefsRef]);
}
