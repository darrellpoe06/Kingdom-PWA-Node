#!/usr/bin/env node
// captions-json-to-text — render the NAS caption fetcher's JSON into readable text.
//
// SHAPE, read off the real producer (infra/nas-sme-pipeline/youtube-captions.py
// lines 135/139) rather than assumed:
//   { "<videoId>": { text, source, lang, words } }          on success
//   { "<videoId>": { text: "", error: "...", source } }     when captions are absent
//
// TIMED (DR-1712, 2026-11-30). The fetcher now also writes `segments`, the
// caption track with its timings ([[start_seconds, text], ...]). When they are
// present every line is printed as "[m:ss] text", so a quote is cited to the
// moment it was said and linked to open there (youtu.be/<id>?t=<seconds>).
// Darrell, over Bishop Gwin's lessons: "Why no timestamps?" The paragraph below
// describes a file written BEFORE that change; it still renders, and still says
// plainly that it carries no times.
//
// Note what the OLD path does not give us, so a lesson never implies otherwise:
// youtube-captions.py used to join the segments into one string,
// so the text is exact words with NO timestamps. The VTT route
// (scripts/vtt-to-text.mjs) keeps timestamps but is IP-blocked from CI. A
// quotation taken from this file can be attributed to the speaker; it cannot be
// cited to a minute mark. The header says so in the file itself, because the
// person reading it months from now will not remember which route produced it.
//
// It also does not de-duplicate, and does not need to: the rolling-window
// repetition that vtt-to-text.mjs exists to strip is an artifact of the VTT
// display format, not of the segment API. Asserted in the test rather than
// assumed, so nobody "fixes" this by adding a de-duplicator it does not need.

import { readFileSync } from 'node:fs';

const [file, videoId] = process.argv.slice(2);
if (!file || !videoId) {
  console.error('usage: captions-json-to-text.mjs <captions.json> <videoId>');
  process.exit(1);
}

let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (err) {
  console.error(`Could not parse ${file}: ${err.message}`);
  process.exit(1);
}

const row = data && typeof data === 'object' ? data[videoId] : null;
if (!row) {
  console.error(`No entry for ${videoId} in ${file}. Keys present: ${Object.keys(data || {}).join(', ') || '(none)'}`);
  process.exit(1);
}

const text = String(row.text || '').trim();
if (!text) {
  // An error row is a real answer, not a crash — print WHAT the NAS said so the
  // caller can tell an IP ceiling from a video that has no captions at all.
  console.error(`No caption text for ${videoId}. The fetcher recorded: ${row.error || 'no-captions'}`);
  process.exit(1);
}

const clock = (sec) => {
  const t = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const r = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};
const timed = Array.isArray(row.segments) ? row.segments.filter((s) => Array.isArray(s) && s.length >= 2 && String(s[1]).trim()) : [];
if (timed.length) {
  const lines = timed.map(([start, said]) => `[${clock(start)}] ${String(said).replace(/\s+/g, ' ').trim()}`);
  process.stdout.write(
    `# Transcript of YouTube video ${videoId}, TIMED\n`
    + `# Fetched on the NAS from its residential IP (the CI path is YouTube-IP-blocked;\n`
    + `# infra/nas-loops/services.json transcript-trickle records that measurement).\n`
    + `# Source: ${row.source || 'youtube-asr'}, language ${row.lang || 'en'}, ${text.split(/\s+/).filter(Boolean).length} words, ${timed.length} timed lines.\n`
    + `# Each line opens with the moment it was said. Cite a quote as "at m:ss" and link it to\n`
    + `# https://youtu.be/${videoId}?t=<seconds>, so the reader hears it for themselves.\n`
    + `# These are auto-generated captions - a machine's hearing, not the speaker's own\n`
    + `# text. Verify any wording before quoting a person from it.\n\n`
    + lines.join('\n') + '\n',
  );
  process.exit(0);
}
// Wrap to a readable width without touching a single word.
const words = text.split(/\s+/).filter(Boolean);
const lines = [];
let line = '';
for (const w of words) {
  if (line && (line.length + 1 + w.length) > 96) { lines.push(line); line = w; }
  else line = line ? `${line} ${w}` : w;
}
if (line) lines.push(line);

process.stdout.write(
  `# Transcript of YouTube video ${videoId}\n`
  + `# Fetched on the NAS from its residential IP (the CI path is YouTube-IP-blocked;\n`
  + `# infra/nas-loops/services.json transcript-trickle records that measurement).\n`
  + `# Source: ${row.source || 'youtube-asr'}, language ${row.lang || 'en'}, ${words.length} words.\n`
  + `# NO TIMESTAMPS on this route: the fetcher joins the caption segments, so a\n`
  + `# quotation here can be attributed to the speaker but NOT cited to a minute mark.\n`
  + `# These are auto-generated captions - a machine's hearing, not the speaker's own\n`
  + `# text. Verify any wording before quoting a person from it.\n\n`
  + lines.join('\n') + '\n',
);
