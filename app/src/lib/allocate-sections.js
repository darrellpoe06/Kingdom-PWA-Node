// A lesson's own sections, dealt across the parts of its plan (moved whole from presentable.js, where the why is written).
const STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'of',
  'to',
  'in',
  'on',
  'it',
  'is',
  'for',
  'with',
  'that',
  'this',
  'they',
  'we',
  'us',
  'you',
  'his',
  'her',
  'their',
  'our',
  'be',
  'as',
  'at',
  'by',
  'from',
  'so',
  'but',
  'not',
  'any',
  'all',
  'why',
  'how',
  'what',
]);

function keyWords(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
  );
}

// How well a run-of-show segment name and a section lead clause name the same
// thing: shared significant words over the smaller of the two vocabularies.
export function nameAffinity(a, b) {
  const A = keyWords(a);
  const B = keyWords(b);
  if (!A.size || !B.size) return 0;
  let shared = 0;
  A.forEach((w) => {
    if (B.has(w)) shared += 1;
  });
  return shared / Math.min(A.size, B.size);
}

/**
 * allocateSections(sections, segmentNames) -> array (one entry per segment) of
 * the sections that part should teach. Order preserving, total, deterministic:
 * every section lands on exactly one segment and none is lost.
 */
export function allocateSections(sections, segmentNames) {
  const segs = Array.isArray(segmentNames) ? segmentNames : [];
  const out = segs.map(() => []);
  const list = Array.isArray(sections) ? sections : [];
  if (!segs.length || !list.length) return out;
  // Pass 1 — pin a section to a segment when both name the same thing. Each
  // segment claims at most one anchor, and anchors must move forward through
  // the lesson, so a later part can never claim an earlier section.
  const anchorOf = new Array(segs.length).fill(-1);
  let from = 0;
  for (let i = 0; i < segs.length; i += 1) {
    let best = -1;
    let bestScore = 0.5; // needs a real overlap, not one stray word
    for (let j = from; j < list.length; j += 1) {
      const score = nameAffinity(segs[i], list[j].label || list[j].heading);
      if (score > bestScore) {
        bestScore = score;
        best = j;
      }
    }
    if (best >= 0) {
      anchorOf[i] = best;
      from = best + 1;
    }
  }
  // Pass 2 — spread everything else EVENLY between the anchors. Flowing each
  // unmatched section to the nearest earlier anchor was the obvious rule and it
  // was wrong in practice: on L142 it put nine of eleven sections on two parts
  // and left five parts empty, which is the same blank panel in a new costume.
  // So the anchors are fixed points and the sections BETWEEN two anchors are
  // dealt evenly across the parts between them, in order. Every section still
  // lands exactly once; now every part that can have content does.
  const pairs = [];
  anchorOf.forEach((secIdx, segIdx) => {
    if (secIdx >= 0) pairs.push([segIdx, secIdx]);
  });
  const bounds = [[-1, -1], ...pairs, [segs.length, list.length]];
  for (let b = 0; b < bounds.length - 1; b += 1) {
    const [aSeg, aSec] = bounds[b];
    const [zSeg, zSec] = bounds[b + 1];
    if (aSec >= 0 && aSec < list.length) out[aSeg].push(list[aSec]); // the anchor itself
    const gapSecs = [];
    for (let j = aSec + 1; j < zSec; j += 1) gapSecs.push(j);
    if (!gapSecs.length) continue;
    const gapSegs = [];
    for (let i = Math.max(0, aSeg + 1); i < Math.min(zSeg, segs.length); i += 1) gapSegs.push(i);
    const targets = gapSegs.length ? gapSegs : [aSeg >= 0 ? aSeg : Math.min(zSeg, segs.length - 1)];
    gapSecs.forEach((j, k) => {
      const t = targets[Math.min(targets.length - 1, Math.floor((k * targets.length) / gapSecs.length))];
      out[t].push(list[j]);
    });
  }
  // Document order inside each part, whatever route a section took to get here.
  out.forEach((g) => g.sort((x, y) => list.indexOf(x) - list.indexOf(y)));
  return out;
}
