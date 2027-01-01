// =============================================================================
// sermon-points — BG's numbered teaching outline, per video, for the library.
// =============================================================================
// Darrell 2026-07-01: under each of Bishop Gwin's videos, list the harvest-
// extracted POINTS — his numbered teaching outline (e.g. today's 5 Elijah points,
// scriptures Isaiah 61:7 / 2 Kings 2:9-10) — so a user can BROWSE the library and
// pick a video BASED ON its points ("show me the one about X").
//
// This module is the PRESENTATION + DISCOVERY layer over the harvest lane's
// output. It does NOT add a harvest TYPE (the coverage denominator + its
// 11%-baseline guard stay untouched) — it reads the points the harvest already
// produced and, where a transcript is present, derives the numbered outline live.
//
// SOURCE PRECEDENCE (most-trusted first):
//   0. 'prep'      — BG's OWN pre-service prep document (emailed to Christina),
//                    parsed by prep-outline.js into his numbered points + the
//                    scriptures under each. His own words + structure = ground
//                    truth; it beats anything parsed from the noisy transcript.
//                    Where a prep outline exists for a service, IT WINS (Darrell
//                    2026-07-02: "where BG's email exists, it wins"). The transcript
//                    lane fills gaps only — never overrides his own outline.
//   1. 'harvest'   — the recorded `lessons` refs on the video_harvests row: BG's
//                    own teaching beats, already mined by the harvest lane.
//   2. 'transcript'— derived live from the service transcript (YouTube captions),
//                    the same corpus, via extractSermonPoints below.
//   3. 'title'     — graceful fallback: the anchor scripture(s) named in the
//                    message title / scriptureRef, so a video with no transcript
//                    yet still shows something real, never a broken/empty state.
//
// HONESTY (DR-0076): every point is a REAL sentence BG said (or a real recorded
// beat) and every scripture literally appears in the source text. Nothing is
// invented; an absent signal stays an honest gap. Pure + dependency-light (only
// the equally-pure extractScriptureRefs), so it is safe in Node + browser + tests.
// =============================================================================
import { extractScriptureRefs } from './video-harvest.js';
import { spokenPoints } from './spoken-points.js';

/** Names that keep their capital when a shouted point is said in a speaking voice. */
const NAMES = /\b(god['’]s|god|jesus|christ|lord|lord['’]s|holy|spirit|father|messiah|king|king['’]s|bible|christian|christians|israel|egypt|judah|judas|jerusalem|moses|joshua|gideon|joseph|joseph['’]s|ruth|naomi|boaz|elijah|elijah['’]s|elisha|nehemiah|nehemiah['’]s|abraham|abraham['’]s|isaac|isaac['’]s|jacob|david|david['’]s|goliath|saul|samuel|solomon|mary|mary['’]s|martha|peter|paul|john|james|ahab)\b/g;

// --- Sentence handling (mirrors transcript-harvest.js, kept local so this file
// stays a small, self-contained unit) ----------------------------------------
function normalize(text) {
  return String(text || '')
    .replace(/>>/g, ' ')          // caption speaker carets
    .replace(/\[[^\]]*\]/g, ' ')  // [Music] / [Applause]
    .replace(/\s+/g, ' ')
    .trim();
}

// Trim an over-long point sentence to a readable claim without cutting a word.
function tidyClaim(s, max = 160) {
  const clean = normalize(s);
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:]$/, '') + '…';
}

// =============================================================================
// extractSermonPoints — his numbered points, heard in a service transcript. The hearing is
// lib/spoken-points.js, scored against his own written outlines; this adds the verses he reads under
// each one. Returns [{ n, text, scriptures: [refs] }] in spoken order, [] when it is not sure.
// =============================================================================
export function extractSermonPoints(transcript, { limit = 12 } = {}) {
  const heard = spokenPoints(transcript, { limit });
  const words = normalize(transcript).split(' ');
  return heard.map((p, i) => {
    // up to the next point, and never further than he stays on one passage
    const to = Math.min(i + 1 < heard.length ? heard[i + 1].at : Infinity, p.at + 160);
    return { n: i + 1, text: p.text, scriptures: extractScriptureRefs([words.slice(p.at, to).join(' ')]).slice(0, 6) };
  });
}

/** A point as it reads on the page: his capitals said in a speaking voice, his words untouched. */
export function sayPoint(text) {
  // the adversary's names are never capitalized, in anybody's outline (CLAUDE.md, Typographic Theology)
  const t = String(text || '').trim().replace(/\b(satan|lucifer|baal)\b/gi, (m) => m.toLowerCase())
    .replace(/^([^“]*)”(?=\s*$)/, '$1').replace(/^“(?=[^”]*$)/, ''); // a quote mark with no partner
  const letters = t.replace(/[^A-Za-z]/g, '');
  if (!letters || letters !== letters.toUpperCase() || letters.length < 4) return t.charAt(0).toUpperCase() + t.slice(1);
  const low = t.toLowerCase().replace(NAMES, (m) => m.charAt(0).toUpperCase() + m.slice(1)).replace(/\bi\b/g, 'I');
  return low.replace(/^([^A-Za-z]*)([a-z])/, (_, a, b) => a + b.toUpperCase()).replace(/([.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase());
}

// =============================================================================
// pointsFromHarvest — read the recorded `lessons` refs off a video_harvests row
// as ordered points. These are BG's own teaching beats already mined by the
// harvest lane; each becomes a point, scriptures scanned from its own text.
// =============================================================================
export function pointsFromHarvest(harvestRow, { limit = 8 } = {}) {
  const lessons = harvestRow?.harvests?.lessons;
  // Read by the house (DR-2650): the outline as it was heard, with its verses and the second each point began.
  if (Array.isArray(lessons?.points) && lessons.points.length)
    return lessons.points.slice(0, 12).map((p, i) => ({ n: i + 1, text: tidyClaim(p.text, 200), scriptures: Array.isArray(p.scriptures) ? p.scriptures : [], at: Number.isFinite(p.at) ? p.at : null }));
  const refs = Array.isArray(lessons?.refs) ? lessons.refs.filter((r) => typeof r === 'string' && r.trim()) : [];
  if (!refs.length) return [];
  const out = [];
  const seen = new Set();
  for (const raw of refs) {
    const claim = tidyClaim(raw);
    const key = claim.toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim();
    if (key.length < 8 || seen.has(key)) continue;
    seen.add(key);
    out.push({ n: out.length + 1, text: claim, scriptures: extractScriptureRefs([raw]).slice(0, 6) });
    if (out.length >= limit) break;
  }
  return out;
}

// =============================================================================
// pointsFromPrep — read BG's parsed pre-service prep outline (from sermon_prep,
// produced by prep-outline.js) as the display points. His numbered points already
// carry their own (correct, incrementing) number and the scriptures under each,
// plus any lettered sub-points — the authoritative structure, passed through as-is.
// =============================================================================
export function pointsFromPrep(prep, { limit = 12 } = {}) {
  const raw = Array.isArray(prep?.points) ? prep.points : [];
  const out = [];
  for (const p of raw) {
    const text = tidyClaim(p?.text || '', 200);
    if (!text) continue;
    const n = Number.isFinite(p?.n) && p.n > 0 ? p.n : out.length + 1;
    const scriptures = Array.isArray(p?.scriptures) ? p.scriptures.filter((s) => typeof s === 'string' && s.trim()).slice(0, 10) : [];
    const subpoints = Array.isArray(p?.subpoints)
      ? p.subpoints.map((s) => ({
        label: String(s?.label || '').slice(0, 3),
        text: tidyClaim(s?.text || '', 200),
        scriptures: Array.isArray(s?.scriptures) ? s.scriptures.filter((x) => typeof x === 'string' && x.trim()).slice(0, 10) : [],
      })).filter((s) => s.text)
      : [];
    out.push({ n, text, scriptures, subpoints });
    if (out.length >= limit) break;
  }
  return out;
}

// =============================================================================
// pointsForVideo — the ONE call the library surface uses. Resolves points by
// source precedence (prep -> harvest -> transcript -> title fallback) and rolls
// up the distinct scriptures across all points (+ the message's own anchor
// scripture) so the card can show a scripture strip even with zero numbered
// points. Always returns a well-formed bundle; never throws.
//
//   sermon:     { title, scriptureRef, ... }   — the message row (for fallback)
//   prep:       a sermon_prep row (or null)     — BG's own emailed outline (WINS)
//   harvestRow: a toHarvestShape() row (or null) — recorded lessons refs
//   transcript: { text } | string | null       — the service transcript
//
// When a prep outline exists for the service it WINS: the transcript lane never
// overrides BG's own words. A prep with scriptures but no numbered points (a
// scripture-reading service) still supplies the scripture strip — honestly his.
// =============================================================================
export function pointsForVideo({ sermon = {}, prep = null, harvestRow = null, transcript = null } = {}) {
  const transcriptText = transcript && typeof transcript === 'object'
    ? (transcript.text || '') : (typeof transcript === 'string' ? transcript : '');

  // A draft made from the recording sits in the same table (prep_from_transcript.py). It is never called his.
  const drafted = String(prep?.source || '').toLowerCase() === 'transcript';
  const prepPoints = pointsFromPrep(prep);
  const prepScriptures = Array.isArray(prep?.scriptures)
    ? prep.scriptures.filter((s) => typeof s === 'string' && s.trim()) : [];
  const prepActive = prepPoints.length > 0 || (!drafted && prepScriptures.length > 0);

  let points;
  let source;
  if (prepActive) {
    points = prepPoints;
    source = drafted ? 'transcript' : 'prep';
  } else {
    points = pointsFromHarvest(harvestRow);
    source = points.length ? 'harvest' : 'none';
    if (!points.length && transcriptText.trim()) {
      points = extractSermonPoints(transcriptText);
      if (points.length) source = 'transcript';
    }
  }

  // Roll up every distinct scripture: BG's prep list (his key text first) + the
  // anchor(s) named on the row + the ones attached to points and sub-points.
  // De-duped, order preserved.
  const anchor = extractScriptureRefs([sermon.scriptureRef, sermon.title]);
  const pointRefs = points.flatMap((p) => [...(p.scriptures || []), ...((p.subpoints || []).flatMap((s) => s.scriptures || []))]);
  const seen = new Set();
  const scriptures = [];
  for (const ref of [...(prepActive ? prepScriptures : []), ...anchor, ...pointRefs]) {
    const key = ref.toLowerCase();
    if (!seen.has(key)) { seen.add(key); scriptures.push(ref); }
  }

  if (!prepActive && !points.length && scriptures.length) source = 'title';
  return { points, scriptures, source, count: points.length };
}

// A flat searchable string for a video's points bundle — folded into the
// library search so "show me the one about X" matches a point's text or a
// scripture, not just the title. Kept tiny + deterministic.
export function pointsSearchText(bundle) {
  if (!bundle) return '';
  const pts = (bundle.points || []).map((p) => p.text).join(' ');
  const scr = (bundle.scriptures || []).join(' ');
  return `${pts} ${scr}`.trim();
}
