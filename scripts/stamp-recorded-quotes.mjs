#!/usr/bin/env node
// =============================================================================
// stamp-recorded-quotes: every quoted line of a recording gets the moment it was said (DR-1712)
// =============================================================================
// Darrell 2026-11-30, over Bishop Gwin's lessons: "Why no timestamps?" A lesson is
// written with each recorded quote followed by a moment token:
//
//     he said, "We are not going to stay in this valley." (at {{at:5JuI-6uS3VU}})
//
// and each recording's source carries "(quoted lines at {{times:ID}})" and a link
// "https://youtu.be/ID?t={{first:ID}}". This finds every quote's exact words in that
// recording's TIMELINE (the caption track with its seconds, [[start, text], ...], the
// shape video_transcripts.segments holds) and writes the moment in: `(at 23:15)`,
// "quoted lines at 4:10, 23:15", `?t=250`.
//
// It refuses rather than guesses (DR-0076): a quote whose words are not in the
// timeline, a token whose recording has no timeline, or a quote that appears twice
// with different moments in one lesson leaves the file UNTOUCHED and names each one.
//
//   node scripts/stamp-recorded-quotes.mjs <timelines.json> <lesson.js> [<lesson.js> ...]
//
// timelines.json: { "<videoId>": [[start_seconds, "caption text"], ...], ... }
// =============================================================================
import { readFileSync, writeFileSync } from 'node:fs';

export const norm = (t) =>
  String(t)
    .replace(/\\'/g, "'")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function clock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

/** words[] and the start second of the caption line each word came from. */
export function indexTimeline(segments) {
  const words = [];
  const at = [];
  for (const seg of segments || []) {
    if (!Array.isArray(seg) || seg.length < 2) continue;
    for (const w of norm(seg[1]).split(' ').filter(Boolean)) {
      words.push(w);
      at.push(Number(seg[0]) || 0);
    }
  }
  return { words, at };
}

/** The second the quote's first word was said, or null when its words are not in the timeline in order. */
export function momentOf(index, said) {
  const q = norm(said).split(' ').filter(Boolean);
  if (!q.length) return null;
  outer: for (let i = 0; i + q.length <= index.words.length; i++) {
    for (let j = 0; j < q.length; j++) if (index.words[i + j] !== q[j]) continue outer;
    return index.at[i];
  }
  return null;
}

const QUOTE_AT = /"([^"]+)"(\s*)\(at \{\{at:([A-Za-z0-9_-]{11})\}\}\)/g;

/** Pure. -> { text, problems, moments: {vid: [sec...]} }. text is unchanged when there are problems. */
export function stamp(source, timelines) {
  const problems = [];
  const moments = {};
  const index = {};
  const out = source.replace(QUOTE_AT, (whole, said, gap, vid) => {
    if (!timelines[vid] || !timelines[vid].length) {
      problems.push(`${vid}: no timeline for this recording ("${said.slice(0, 50)}")`);
      return whole;
    }
    index[vid] ??= indexTimeline(timelines[vid]);
    const sec = momentOf(index[vid], said);
    if (sec == null) {
      problems.push(`${vid}: NOT IN THE TIMELINE: "${said}"`);
      return whole;
    }
    (moments[vid] ??= []).push(sec);
    return `"${said}"${gap}(at ${clock(sec)})`;
  });
  let text = out
    .replace(/\{\{times:([A-Za-z0-9_-]{11})\}\}/g, (w, vid) => {
      if (!moments[vid]) {
        problems.push(`${vid}: a source lists its quoted lines, and the lesson quotes nothing from it`);
        return w;
      }
      return [...new Set(moments[vid].map(Math.floor))]
        .sort((a, b) => a - b)
        .map(clock)
        .join(', ');
    })
    .replace(/\{\{first:([A-Za-z0-9_-]{11})\}\}/g, (w, vid) => (moments[vid] ? String(Math.floor(Math.min(...moments[vid]))) : w));
  // A moment token anywhere else (not right after a quote, or misspelt) is never left for a reader.
  if (!problems.length) for (const t of text.match(/\{\{(?:at|times|first):[^}]*\}\}/g) || []) problems.push(`token left unstamped: ${t}`);
  if (problems.length) text = source;
  return { text, problems, moments };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [tl, ...files] = process.argv.slice(2);
  if (!tl || !files.length) {
    console.error('usage: stamp-recorded-quotes.mjs <timelines.json> <lesson.js> [...]');
    process.exit(2);
  }
  const timelines = JSON.parse(readFileSync(tl, 'utf8'));
  let failed = 0;
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    const { text, problems, moments } = stamp(src, timelines);
    const n = Object.values(moments).reduce((a, v) => a + v.length, 0);
    if (problems.length) {
      failed++;
      console.log(`${f}: NOT stamped, ${problems.length} problem(s):`);
      for (const p of problems) console.log('  ' + p);
    } else {
      if (text !== src) writeFileSync(f, text);
      console.log(`${f}: ${n} quote(s) stamped across ${Object.keys(moments).length} recording(s)`);
    }
  }
  process.exit(failed ? 1 : 0);
}
