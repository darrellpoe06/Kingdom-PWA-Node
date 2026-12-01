#!/usr/bin/env node
// =============================================================================
// ai-usage-ledger — a build that lands without its cost line is a red build
// =============================================================================
// DR-1347 (DR-1330 D8). The Ways review measured that AI spend was tracked per
// DAY on a runner and never per task, and that the file built to answer "this
// model or that one" (delay-ledger.json) held two entries. This keeps the
// slide's project-results table from the build side:
//
//   --check   validates app/src/lib/ai-usage-ledger.json (shape, unique ids,
//             models described, a session's token reading is a subtraction
//             not a guess) and REQUIRES every decision record numbered
//             FIRST_LEDGERED_DR or higher to be named by an entry. A record
//             that lands without its line fails the guards leg.
//   --add     adds an entry from flags (placed off the tail, DR-1536), so a session records its own
//             delivery in one command:
//             node scripts/ai-usage-ledger.mjs --add --id <task-id> --date YYYY-MM-DD \
//               --task "..." --drs <the record's id> [--prs <pr number>] --model claude-fable-5-1 \
//               --wall 0.3 --estimate 8 [--tokens-in N --tokens-out N --usd X] [--notes "..."]
//
//             --prs is OPTIONAL (DR-1477): the line is written in the same commit
//             as the record, before the PR exists. NOTHING fills it in later, on
//             purpose: no workflow writes this file, and a later branch editing
//             an old entry would make resolve-ledger-conflicts refuse every open
//             branch on that id (unionById refuses an id that differs between
//             sides). The PR is read from the squash commit that adds the record,
//             whose subject ends "(#NNNN)".
//
// Tokens and dollars stay null where no meter exposes them; the validator
// refuses a cost with no tokens behind it (a guess, not a meter).
// =============================================================================
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const LEDGER_PATH = 'app/src/lib/ai-usage-ledger.json';
export const FIRST_LEDGERED_DR = 1331;

/** Decision record numbers on disk at or above the first ledgered one. */
export function recordsOnDisk(dir, first = FIRST_LEDGERED_DR) {
  return readdirSync(dir)
    .map((f) => f.match(/^DR-(\d{4})-/))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .filter((n) => n >= first)
    .sort((a, b) => a - b);
}

export function missingLines(recordNumbers, ledgeredDrs) {
  return recordNumbers.filter((n) => !ledgeredDrs.has(`DR-${String(n).padStart(4, '0')}`)).map((n) => `DR-${String(n).padStart(4, '0')}`);
}

/**
 * Pure. The one serialization this file is allowed to be on disk: exactly what
 * `--add` writes, which is `JSON.stringify(ledger, null, 2)` and one newline.
 *
 * NOT TIDINESS — IT IS THE CONFLICT (DR-1369). MEASURED over the last eight
 * landings, the file oscillated between `—` escapes and literal em-dashes:
 *
 *   cbc07181aa 0 escapes · 95227a28bd 4 · f415316c47 0 · 7395ffb28a 0
 *   09d800aa17 4 · 3a073d0c3d 0 · f80bf69dea 0 · eab90722c1 0
 *
 * `--add` writes literal UTF-8; a session that hand-writes the JSON instead
 * writes the escapes, trying to be careful about ASCII. Four lines therefore
 * FLIP every other landing, which makes the whole file conflict on any branch
 * created across a flip even when both sides only appended one entry at the
 * end. Half the catch-up tax on this file was a writer disagreement, not a
 * merge problem, so it is fixed at the writer rather than resolved forever.
 *
 * A number is normalized too: the same re-serialization turned
 * `"wallClockHours": 1.0` into `1`, which is the same value and another
 * conflicting line.
 */
export function canonicalFault(raw, parsed = null) {
  let ledger = parsed;
  if (ledger === null) {
    try { ledger = JSON.parse(raw); } catch { return null; } // a parse error is its own finding
  }
  const canonical = `${JSON.stringify(ledger, null, 2)}\n`;
  if (raw === canonical) return null;
  const escapes = (raw.match(/\\u[0-9a-fA-F]{4}/g) || []).length;
  const why = escapes
    ? `${escapes} \\uXXXX escape(s) where the writer emits literal UTF-8`
    : 'whitespace, key order or number formatting differs from the writer';
  return `${LEDGER_PATH} is not in the writer's own serialization: ${why}. Re-serialize it (or append with --add, which does) so a two-sided append is the only thing that ever conflicts here (DR-1369).`;
}

/**
 * Where --add puts a new entry (DR-1536). Appending at the tail made every open
 * lesson branch conflict on every merge to main: each landing appends there too,
 * so each PR had to merge main again and re-run CI, and a long queue never drained.
 * Order carries no meaning in this ledger (it is checked by id), so the entry goes
 * to a slot read from its own id, never inside the last TAIL_GUARD entries: two
 * branches adding at once land in different places and git merges them cleanly.
 * Deterministic, so the same id always lands in the same slot.
 */
export const TAIL_GUARD = 40;
// A decision id (DR-NNNN) is placed by Fibonacci hashing on its number, not by
// FNV-1a. MEASURED 2026-12-01 (DR-1739): with FNV-1a, consecutive DR numbers
// landed in adjacent INDEX slots at 56 table sizes between 200 and 3000 (worst
// 128 of 200 pairs; 29 at the 745-row table the next record on main produced),
// because FNV's multiplier 16777619 is 235 mod 706 and 3 x 235 is -1 mod 706.
// Adjacent slots are exactly the two-sibling conflict DR-1602 exists to prevent.
// The golden-ratio step puts consecutive integers about 38% of the table apart
// at every size: zero adjacent pairs at every table size from 51 to 5000.
// Ledger entry ids (not DR-NNNN) keep FNV-1a, unchanged.
const PHI_FRACTION = (Math.sqrt(5) - 1) / 2;
export function placementIndex(id, length, guard = TAIL_GUARD) {
  if (length <= guard) return length;
  const dr = /^DR-(\d+)$/.exec(String(id));
  if (dr) return Math.floor(((Number(dr[1]) * PHI_FRACTION) % 1) * (length - guard + 1));
  let h = 0x811c9dc5; // FNV-1a, 32-bit
  for (const ch of String(id)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  // Mix before the modulus (MurmurHash3's 32-bit finalizer, DR-1757). FNV-1a alone
  // keeps the last character's effect in a few low bits, so ids that differ only in
  // their final digit ("x-1744", "x-1745") fell on neighbouring slots at some table
  // sizes: 29 of 200 consecutive records at 745 rows, 128 at 325. Mixed, the worst
  // size from 300 to 3000 has 7.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % (length - guard + 1);
}

/**
 * An entry for a record numbered PLACED_FROM_DR or higher may not sit among the
 * last TAIL_GUARD entries (DR-1602): that is where a hand append lands, and two
 * hand appends always conflict. --add never puts one there.
 */
export const PLACED_FROM_DR = 1607;
export function tailEntryFindings(ledger, guard = TAIL_GUARD) {
  const entries = ledger.entries || [];
  return entries.slice(Math.max(0, entries.length - guard)).flatMap((e) => {
    const n = Math.max(0, ...(e.drs || []).map((d) => Number(String(d).replace(/^DR-/, '')) || 0));
    return n >= PLACED_FROM_DR ? [`${e.id}: appended in the last ${guard} entries, where sibling PRs collide; delete it and re-add it with --add (DR-1602)`] : [];
  });
}

function flag(name, argv) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const { validateLedger, ledgeredDrs } = await import('../app/src/lib/ai-usage-ledger-rules.js');
  const argv = process.argv.slice(2);
  const path = join(ROOT, LEDGER_PATH);
  const raw = readFileSync(path, 'utf8');
  const ledger = JSON.parse(raw);
  if (argv.includes('--add')) {
    const num = (v) => (v === undefined ? null : Number(v));
    const entry = {
      id: flag('id', argv),
      date: flag('date', argv) || new Date().toISOString().slice(0, 10),
      task: flag('task', argv),
      drs: (flag('drs', argv) || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      prs: (flag('prs', argv) || '')
        .split(',')
        .map((s) => Number(s.trim()))
        .filter(Boolean),
      model: flag('model', argv) || 'claude-fable-5-1',
      tokens: flag('tokens-in', argv) !== undefined ? { in: num(flag('tokens-in', argv)), out: num(flag('tokens-out', argv)) } : null,
      costUsd: flag('usd', argv) !== undefined ? num(flag('usd', argv)) : null,
      wallClockHours: num(flag('wall', argv)),
      estimateWithoutAiHours: num(flag('estimate', argv)),
      notes: flag('notes', argv) || '',
    };
    const at = placementIndex(entry.id, ledger.entries.length);
    const next = { ...ledger, entries: [...ledger.entries.slice(0, at), entry, ...ledger.entries.slice(at)] };
    const findings = validateLedger(next);
    if (findings.length) {
      console.error(`ai-usage-ledger: the entry is not sound:\n  ${findings.join('\n  ')}`);
      process.exit(1);
    }
    writeFileSync(path, JSON.stringify(next, null, 2) + '\n');
    console.log(
      `ai-usage-ledger: added ${entry.id} (${entry.drs.join(', ')}; ${entry.wallClockHours} h measured, ${entry.estimateWithoutAiHours} h estimated without AI).`
    );
    process.exit(0);
  }
  const findings = validateLedger(ledger);
  const serialization = canonicalFault(raw, ledger);
  if (serialization) findings.push(serialization);
  findings.push(...tailEntryFindings(ledger));
  const missing = missingLines(recordsOnDisk(join(ROOT, 'docs/decisions')), ledgeredDrs(ledger));
  for (const m of missing) findings.push(`${m} landed without a line in ${LEDGER_PATH} — add it with --add (DR-1347)`);
  if (findings.length) {
    console.error(`ai-usage-ledger: ${findings.length} finding(s):\n  ${findings.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`ai-usage-ledger: OK — ${ledger.entries.length} tasks ledgered, every record from DR-${FIRST_LEDGERED_DR} on has its line.`);
}
