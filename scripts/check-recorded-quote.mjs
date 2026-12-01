#!/usr/bin/env node
// =============================================================================
// check-recorded-quote — a quote from a recording ships only if BOTH hearings hold it (DR-1765)
// =============================================================================
// Darrell 2026-12-01: "We want verified info." A recording reaches us as the
// captions (one machine's hearing) and, through recording-witness.yml, as a
// second hearing of the audio itself. A line goes inside quotation marks in a
// lesson only when it is a contiguous span of EVERY hearing given; a span any
// hearing lacks is told as summary, never quoted (DR-1712).
//
// Comparison ignores what a hearing cannot carry: case, punctuation, the
// [music] / [0:12] / >> marks, and the spelling of the few names a machine
// mishears (ALIASES). It never ignores a word.
//
//   node scripts/check-recorded-quote.mjs --quotes q.json --hearing captions.txt --hearing whisper.txt
//     q.json: ["exact quoted line", ...]  -> exit 1 naming each line any hearing lacks
// =============================================================================
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Names a machine mishears, written the way the speaker's own ministry spells them. */
export const ALIASES = Object.freeze({
  munroe: ['monroe', 'munro', 'monro'],
  myles: ['miles'],
  bain: ['bane'],
});

const ALIAS_OF = new Map(Object.entries(ALIASES).flatMap(([canon, alts]) => alts.map((a) => [a, canon])));

/** The words of a text, as a hearing can carry them. */
export function words(text) {
  return String(text || '')
    .replace(/\[[^\]]*\]/g, ' ') // [music], [laughter], [0:12]
    .replace(/>>/g, ' ')
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean)
    .map((w) => ALIAS_OF.get(w) || w);
}

/** True when the quote's words appear, in order and unbroken, in the hearing. */
export function heardIn(quote, hearing) {
  const q = words(quote);
  if (q.length < 3) return false; // too short to stand as his words on its own
  return ` ${words(hearing).join(' ')} `.includes(` ${q.join(' ')} `);
}

/** For each quote: which hearings hold it, and whether it may ship (held by all). */
export function judge(quotes, hearings) {
  return quotes.map((quote) => {
    const held = hearings.map((h) => heardIn(quote, h));
    return { quote, held, ok: hearings.length >= 2 && held.every(Boolean) };
  });
}

function main(argv) {
  const quotesFile = argv[argv.indexOf('--quotes') + 1];
  const hearings = argv.flatMap((a, i) => (a === '--hearing' ? [readFileSync(argv[i + 1], 'utf8')] : []));
  if (!quotesFile || hearings.length < 2) {
    console.error('usage: --quotes q.json --hearing a.txt --hearing b.txt (two hearings at least)');
    return 2;
  }
  const out = judge(JSON.parse(readFileSync(quotesFile, 'utf8')), hearings);
  for (const r of out) console.log(`${r.ok ? 'OK  ' : 'MISS'} [${r.held.map((h) => (h ? 'y' : 'n')).join('')}] ${r.quote}`);
  const bad = out.filter((r) => !r.ok).length;
  console.log(`check-recorded-quote: ${out.length - bad} of ${out.length} held by every hearing`);
  return bad ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
