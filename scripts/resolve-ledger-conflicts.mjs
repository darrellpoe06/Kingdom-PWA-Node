#!/usr/bin/env node
// =============================================================================
// resolve-ledger-conflicts — the two ledger files merge themselves (DR-0644)
// =============================================================================
// MEASURED 2026-09-24 23:15 UTC: every open agent PR (#1782, #1793, #1795,
// #1796 ...) was green on CI and could not merge — GitHub's update-branch said
// "merge conflict between base and head" on all four, and the conflict was only
// ever in the two files nearly every PR touches:
//
//   docs/decisions/INDEX.md          every PR appends a DR row and edits the
//                                    single "**Next ID:** DR-NNNN." line
//   app/src/lib/legibility-health.json   generated; must be byte-identical to
//                                    a fresh `legibility-guard.mjs --health`
//
// Each merge to main knocked every other PR out of date, the same two files
// were resolved BY HAND, CI re-ran (~20 min), and another merge landed in the
// meantime. Hand resolution also once shipped conflict markers inside INDEX.md.
//
// A THIRD FILE JOINED THEM 2026-11-06 (DR-1369):
//
//   app/src/lib/ai-usage-ledger.json   DR-1347 made a cost entry MANDATORY on
//                                      every record, so this file now changes
//                                      on every branch exactly as INDEX.md
//                                      does. It was not in this set, so the
//                                      same conflict was resolved BY HAND five
//                                      times in one afternoon across nine
//                                      branches — quadratic in open branches,
//                                      and a textual merge FUSES two appended
//                                      objects into one plausible, wrong row
//                                      carrying two ids.
//
// This script resolves ONLY those three files, and refuses if anything else is
// in conflict (a real conflict is a human's / the owning agent's call).
//
//   INDEX.md   union of every line from both sides; DR rows de-duplicated by
//              id (first kept, table order kept); every "**Next ID:**" line
//              folded into ONE, written as the DERIVED pointer (DR-1477: one
//              fixed sentence, no number, no branch edits it); every
//              annotation an old-shape pointer carried is kept on the frozen
//              history line, never dropped.
//   health     regenerated with `node scripts/legibility-guard.mjs --health`.
//   usage      UNIONED BY `id`, never merged as text, main's order kept and
//              ours appended — and REFUSED when the same id differs between
//              the sides, which is the one case no rule can pick (see
//              unionById's comment: on 2026-11-06 the right answer was "keep
//              ours" in the morning and "keep main's" in the afternoon).
//
// Then it VERIFIES, loudly: `node scripts/business-systems-guard.mjs` must
// pass, and no merge-touched file may carry a conflict marker.
//
// Modes:
//   node scripts/resolve-ledger-conflicts.mjs
//       Run in a working tree mid-merge (after `git merge --no-commit`).
//       Exit 0 = resolved + verified (files staged); 2 = refused (other files
//       conflict; they are named); 1 = verification failed.
//   node scripts/resolve-ledger-conflicts.mjs --driver %O %A %B
//       Git merge-driver mode for INDEX.md (.gitattributes `merge=dr-ledger`).
//       Writes the resolved text to %A. The pointer is the derived line
//       either way (DR-1477), so neither mode writes a number into it.
//
// Pure functions exported for vitest (proven-to-catch in
// app/src/__tests__/resolve-ledger-conflicts.test.js).
// =============================================================================
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// THE DERIVED POINTER (DR-1477), written out here and NOT imported: this file
// is copied ALONE to $RUNNER_TEMP by keep-prs-current.yml (the copy on main
// resolves every branch), so it may import nothing of its own. The canonical
// copy is scripts/lib/decision-pointer.mjs; the-pointer-is-derived.test.js
// fails the build if the two ever differ by a byte.
export const DERIVED_POINTER =
  '**Next ID:** derived, never typed. Run `node scripts/claim-decision-number.mjs --reserve`: it reads the highest record on disk and on origin/main, every unlanded branch and every `reserve/dr-*` on origin, and holds the next number for you. No branch edits this line.';
export const HISTORY_PREFIX = '**Pointer history, frozen by DR-1477 when the pointer became derived; no branch edits it:**';
const isDerivedPointer = (line) => String(line || '').trimEnd() === DERIVED_POINTER;
const isHistoryLine = (line) => String(line || '').startsWith(HISTORY_PREFIX);

export const LEDGER_INDEX = 'docs/decisions/INDEX.md';
export const LEGIBILITY_HEALTH = 'app/src/lib/legibility-health.json';
export const LEDGER_FILES = [LEDGER_INDEX, LEGIBILITY_HEALTH];
export const USAGE_LEDGER = 'app/src/lib/ai-usage-ledger.json';
/**
 * Every file this resolver will accept in conflict. A third file joined the two
 * on 2026-11-06 (DR-1369): DR-1347 made a cost entry MANDATORY on every record,
 * so `ai-usage-ledger.json` now changes on every branch exactly as INDEX.md
 * does — and it was not in this set, so every landing dirtied every open branch
 * and the catch-up was by hand. MEASURED: the same conflict set resolved five
 * times in one afternoon across nine branches, which is quadratic in branches.
 *
 * WHY A UNION IS SAFE HERE AND REFUSING WAS RIGHT FOR INDEX ROWS. DR-0644 made
 * this resolver REFUSE two INDEX rows that share a DR number, because a DR
 * number is a scarce claim: two different decisions reaching for 0762 is a real
 * collision and keeping one silently deletes a decision. A usage entry is keyed
 * by its TASK id — a slug of the work — which two branches never pick by
 * accident. So two sides of this file are two different appends, and the union
 * loses nothing. The one case that is NOT an append is handled by refusing it,
 * below.
 */
export const WORKFLOW_BUDGET = 'scripts/workflow-budget.json';
export const FILE_BUDGETS = 'scripts/file-budgets.json';
/**
 * The two budget ratchets, and what each one's ceiling actually is.
 *
 * `raiseKey` is the field a raise entry is about, `ceiling` the field holding
 * the limit, and `perKey` says whether the from->to chain is global (workflow
 * lines: one number) or per subject (file budgets: a map of path -> lines).
 */
/** The guard that OWNS each budget's measurement; the resolver never measures. */
export const BUDGET_GUARDS = Object.freeze({
  [WORKFLOW_BUDGET]: { script: 'scripts/workflow-register.mjs' },
  [FILE_BUDGETS]: { script: 'scripts/file-budget-guard.mjs' },
});

export const BUDGET_SPECS = Object.freeze({
  [WORKFLOW_BUDGET]: { raiseKey: 'dr', ceiling: 'totalLines', perKey: false, why: 'reason' },
  [FILE_BUDGETS]: { raiseKey: 'file', ceiling: 'budgets', perKey: true, why: 'why' },
});

/**
 * Every file this resolver will accept in conflict. A third file joined the two
 * on 2026-11-06 (DR-1369): DR-1347 made a cost entry MANDATORY on every record,
 * so `ai-usage-ledger.json` now changes on every branch exactly as INDEX.md
 * does — and it was not in this set, so every landing dirtied every open branch
 * and the catch-up was by hand. MEASURED: the same conflict set resolved five
 * times in one afternoon across nine branches, which is quadratic in branches.
 *
 * WHY A UNION IS SAFE HERE AND REFUSING WAS RIGHT FOR INDEX ROWS. DR-0644 made
 * this resolver REFUSE two INDEX rows that share a DR number, because a DR
 * number is a scarce claim: two different decisions reaching for 0762 is a real
 * collision and keeping one silently deletes a decision. A usage entry is keyed
 * by its TASK id — a slug of the work — which two branches never pick by
 * accident. So two sides of this file are two different appends, and the union
 * loses nothing. The one case that is NOT an append is handled by refusing it,
 * below.
 *
 * THE TWO BUDGET RATCHETS JOINED ON 2026-11-09, and they are a different shape
 * from the three above: an append-only `raises` history PLUS a ceiling that is
 * a MEASUREMENT of the merged tree. `keep-prs-current` calls them "the owner's
 * call" and they are not, quite — measured on #2582, where both sides had
 * branched from the same baseline so the unioned history held two entries
 * claiming it. The resolution is a union plus a re-measure, and the file
 * carries its own precedent: DR-1363's reason records re-basing exactly that
 * way when main moved under it. What the resolver must NEVER do is invent a
 * ceiling, so it measures one (the caller supplies the measurement) and refuses
 * when the measurement needs a raise that no entry explains.
 */
/**
 * THE LEARNING ZONE INDEX JOINED ON 2026-12-01 (DR-1770). It is GENERATED from
 * the lesson sources by scripts/derive-learn-discover-index.mjs, so every
 * lesson PR changes it, every lesson landing on main conflicts every other open
 * lesson PR on it, and keep-prs-current called it "the owner's call". Measured
 * that day: two fully green lesson PRs (#2930, #2981) each lost several CI
 * rounds of about two hours to this one file. Like legibility-health.json it is
 * never merged as text: it is regenerated from the merged sources, and
 * learn-discover-index-is-fresh.test.js proves the result in CI.
 */
export const LEARN_DISCOVER_INDEX = 'app/src/lib/learn-discover-index.json';
export const DISCOVER_DERIVER = 'scripts/derive-learn-discover-index.mjs';
export const RESOLVED_FILES = [...LEDGER_FILES, USAGE_LEDGER, WORKFLOW_BUDGET, FILE_BUDGETS, LEARN_DISCOVER_INDEX];

/**
 * Regenerate the Learning Zone index from the merged lesson sources. The deriver
 * imports lesson modules, so it runs under the app's own vite-node; on a runner
 * with no app dependencies (keep-prs-current) they are installed the first time
 * they are needed, and only then. Returns { ok, why }.
 */
export function regenerateDiscoverIndex(cwd, { log = console.log } = {}) {
  const app = join(cwd, 'app');
  if (!existsSync(join(cwd, DISCOVER_DERIVER))) return { ok: false, why: `${DISCOVER_DERIVER} is missing` };
  const viteNode = join(app, 'node_modules', '.bin', 'vite-node');
  if (!existsSync(viteNode)) {
    log('learn-discover-index.json: the app has no dependencies here; installing them once (npm ci).');
    const ci = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: app, encoding: 'utf8', timeout: 15 * 60 * 1000 });
    if (ci.status !== 0 || !existsSync(viteNode)) {
      return { ok: false, why: `npm ci in app/ exited ${ci.status}\n${(ci.stdout || '').slice(-800)}${(ci.stderr || '').slice(-800)}` };
    }
  }
  const r = spawnSync(viteNode, [join('..', DISCOVER_DERIVER)], { cwd: app, encoding: 'utf8', timeout: 10 * 60 * 1000 });
  if (r.status !== 0) return { ok: false, why: `${DISCOVER_DERIVER} exited ${r.status}\n${r.stdout}${r.stderr}` };
  return { ok: true, why: (r.stdout || '').trim().split('\n').pop() };
}

const ROW_RE = /^\| \[DR-(\d{4})\]\(([^)]*)\)/;
const NEXT_RE = /^\*\*Next ID:\*\*/;
// SEVEN OR MORE, not exactly seven (2026-11-05, DR-1321). git writes EIGHT
// characters when it has to disambiguate a path -- a rename or renumber
// conflict produces `<<<<<<<< HEAD:old/path.md`, `========`, `>>>>>>>>
// origin/main:new/path.md`. The old pattern was `<{7}(?: |$)`, so eight
// brackets read as seven followed by a bracket, which is neither a space nor
// end-of-line: NO MATCH. This guard exists to keep conflict markers out of the
// ledger and it was blind to the one kind THIS ledger produces most, because a
// DR renumber is a rename (DR-1021 recorded nineteen in one week).
//
// MEASURED on main at c6e86c52f: exactly one file carried them, and it was
// `DR-1185-one-teaching-is-one-lesson.md` -- the record that DEFINES the rule
// at the centre of DR-1317, broken in its own title line since #2372, with
// every run of this guard reporting "zero conflict markers".
const MARKER_RE = /^(<{7,}|>{7,}|\|{7,})(?: |$)/;

// -----------------------------------------------------------------------------
// Pure text functions.
// -----------------------------------------------------------------------------

/** Lines (1-based numbers) that are conflict markers. `=======` alone is not
 * counted (it is legal Markdown); the opening/closing markers always pair it. */
export function conflictMarkerLines(text) {
  const out = [];
  text.split('\n').forEach((line, i) => { if (MARKER_RE.test(line)) out.push(i + 1); });
  return out;
}

/**
 * The union of two line sequences that keeps BOTH orders: the shortest common
 * supersequence over their longest common subsequence. Lines the two sides
 * share anchor the merge, so a row theirs added before a shared blank line +
 * pointer stays above them (a plain "ours, then theirs" put it BELOW the
 * pointer — caught in the sweep simulation, 2026-09-24). Blank lines only one
 * side has are taken from ours only.
 */
export function unionKeepingOrder(ours, theirs) {
  const n = ours.length; const m = theirs.length;
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      L[i][j] = ours[i] === theirs[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    }
  }
  const out = [];
  const have = new Set(ours);
  const takeTheirs = (line) => { if (line.trim() !== '' && !have.has(line)) out.push(line); };
  let i = 0; let j = 0;
  while (i < n && j < m) {
    if (ours[i] === theirs[j]) { out.push(ours[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push(ours[i++]);
    else takeTheirs(theirs[j++]);
  }
  while (i < n) out.push(ours[i++]);
  while (j < m) takeTheirs(theirs[j++]);
  return out;
}

/**
 * Replace every conflict hunk with the order-keeping UNION of its two sides
 * (unionKeepingOrder). A diff3 base section (`|||||||`) is dropped. Throws on
 * an unbalanced hunk rather than guess.
 */
export function unionConflictHunks(text) {
  const lines = text.split('\n');
  const out = [];
  let state = 'out';
  let ours = []; let theirs = [];
  for (const line of lines) {
    if (state === 'out') {
      if (/^<{7}(?: |$)/.test(line)) { state = 'ours'; ours = []; theirs = []; continue; }
      if (/^(>{7}|\|{7})(?: |$)/.test(line)) throw new Error(`unbalanced conflict marker: ${line.slice(0, 40)}`);
      out.push(line);
    } else if (state === 'ours') {
      if (/^\|{7}(?: |$)/.test(line)) { state = 'base'; continue; }
      if (line === '=======') { state = 'theirs'; continue; }
      if (/^(<{7}|>{7})(?: |$)/.test(line)) throw new Error(`unbalanced conflict marker: ${line.slice(0, 40)}`);
      ours.push(line);
    } else if (state === 'base') {
      if (line === '=======') { state = 'theirs'; continue; }
      if (/^(<{7}|>{7})(?: |$)/.test(line)) throw new Error(`unbalanced conflict marker: ${line.slice(0, 40)}`);
    } else if (state === 'theirs') {
      if (/^>{7}(?: |$)/.test(line)) {
        out.push(...unionKeepingOrder(ours, theirs));
        state = 'out';
        continue;
      }
      if (/^(<{7}|\|{7})(?: |$)/.test(line) || line === '=======') throw new Error(`unbalanced conflict marker: ${line.slice(0, 40)}`);
      theirs.push(line);
    }
  }
  if (state !== 'out') throw new Error('conflict hunk never closed (no >>>>>>> marker)');
  return out.join('\n');
}

/** Split an UNBALANCED annotation tail on its "(DR-NNNN = " segment markers.
 *
 * MEASURED 2026-10-19 on main's own INDEX.md: the pointer line had grown to
 * 25,721,382 characters -- 25.7 MB on ONE line, inside a 27.5 MB file that
 * every session pays for before any work (DR-0245 fold discipline). It held
 * 28,240 annotation segments of which only 35 were DISTINCT; several appeared
 * 1,074 times each.
 *
 * The cause was this function's own fallback. The split below is paren-BALANCE
 * based, and the accumulated prose carried 70,959 "(" against 69,237 ")" -- a
 * final depth of 1,722, never negative. ONE unclosed paren in prose is enough:
 * depth never returns to 0, so the old `loose += buf` path kept the entire
 * remainder as a single opaque group. Two opaque blobs from opposite sides of
 * a merge are never string-equal, so unionAnnotations could not dedupe them
 * and every fold appended the whole blob to the whole blob. The 1,722 unclosed
 * parens are both cause and consequence: one seed paren, multiplied by the
 * doubling it caused.
 *
 * Splitting on the "(DR-NNNN = " marker does not care how the prose inside a
 * segment parenthesises, so a blob becomes comparable groups again and dedupe
 * works. Text before the first marker is kept as its own group, so nothing is
 * dropped -- the old contract's promise, kept by a means an unclosed paren
 * cannot defeat. */
function splitUnbalancedTail(tail) {
  const MARK = /\(DR-\d{4} = /g;
  const starts = [];
  for (let m = MARK.exec(tail); m; m = MARK.exec(tail)) starts.push(m.index);
  if (!starts.length) return tail.trim() ? [tail.trim()] : [];
  const out = [];
  if (tail.slice(0, starts[0]).trim()) out.push(tail.slice(0, starts[0]).trim());
  starts.forEach((s, i) => {
    const seg = tail.slice(s, i + 1 < starts.length ? starts[i + 1] : tail.length).trim();
    if (seg) out.push(seg);
  });
  return out;
}

/** Split the text after "**Next ID:** DR-NNNN." into its annotation groups:
 * each balanced top-level "( ... )" is one group; loose text between groups is
 * kept as its own group. Unbalanced text is split on its "(DR-NNNN = " markers
 * (never dropped) -- see splitUnbalancedTail for why that fallback exists. */
export function nextIdAnnotations(line) {
  const rest = line.replace(/^\*\*Next ID:\*\*\s*(?:DR-\d{4})?\.?\s*/, '');
  const groups = [];
  let depth = 0; let buf = ''; let loose = '';
  for (const ch of rest) {
    if (depth === 0) {
      if (ch === '(') {
        if (loose.trim()) groups.push(loose.trim());
        loose = ''; buf = '('; depth = 1;
      } else loose += ch;
    } else {
      buf += ch;
      if (ch === '(') depth++;
      else if (ch === ')') { depth--; if (depth === 0) { groups.push(buf); buf = ''; } }
    }
  }
  // Unbalanced tail: split it on its segment markers instead of keeping the
  // whole remainder as one opaque group, which is what let the line double.
  if (depth !== 0) {
    if (loose.trim()) groups.push(loose.trim());
    loose = '';
    groups.push(...splitUnbalancedTail(buf));
  }
  if (loose.trim()) groups.push(loose.trim());
  return groups;
}

/**
 * Render the pointer line from its annotation lists, AND PROVE THE LINE READS
 * BACK AS WHAT WAS WRITTEN (2026-10-29, DR-1292).
 *
 * MEASURED, not reasoned. CI shard 1/4 went red on PR #2487 with
 * `the-pointer-line-stops-doubling` reporting 42 segments and 41 unique. The
 * merge was reproduced exactly (`git worktree add --detach … b134a6e6b` then
 * `git merge --no-commit 9497057c2`) and the conflicted file measured:
 *
 *   pointer line 0 (the branch's side)   42 segments, 41 unique
 *   pointer line 1 (main's side)         45 segments, 45 unique
 *   unionAnnotations of the two          48 segments, 48 unique   <- CORRECT
 *   re-parse of `union.join(' ')`        43 segments, 42 unique   <- what landed
 *
 * So `unionAnnotations` was never the bug: its answer is right and then the
 * RENDERING destroys it. `nextIdAnnotations(ann.join(' ')) !== ann` whenever
 * the prose is unbalanced, because `splitUnbalancedTail` splits only on
 * `(DR-NNNN = ` markers — a segment that does not begin with one is absorbed
 * into the segment before it. Five of the 48 were absorbed, and one absorption
 * produced text identical to another segment. That is where the duplicate came
 * from, and running the resolver again removed it (43/42 -> 42/42, and a third
 * pass is byte-identical to the second, so there is a fixed point and it is one
 * pass away).
 *
 * WHY CONVERGE RATHER THAN FIX THE WRITER. Making every segment
 * self-delimiting means rewriting historical annotation prose — balancing
 * parens somebody actually typed into the record. The annotations ARE the
 * record (DR-0011: append-only), so the writer does not get to edit them. What
 * it can do is refuse to leave a line that does not read back cleanly.
 *
 * SO: fold, render, re-read, and fold again until the line is a fixed point.
 * Two guards, both loud, because a quiet repair here is how the 25.7 MB line
 * grew in the first place:
 *   1. If it has not converged within `maxPasses`, THROW with the counts. A
 *      line that cannot be rendered faithfully is not written at all.
 *   2. Every segment of the first union must still be present VERBATIM in the
 *      final line, or THROW. Convergence may merge segmentation; it must never
 *      lose a word of the record. Measured on the real case: 0 of 48 missing,
 *      and the line shrank by 513 chars, which is the one repeated segment
 *      going away.
 *
 * @param {string} pointer the `**Next ID:** DR-NNNN.` prefix
 * @param {Array<string[]>} lists annotation lists, in the order they were read
 * @param {{maxPasses?: number}} opts
 * @returns {{line: string, passes: number, segments: number}}
 */
export function renderPointerLine(pointer, lists, { maxPasses = 6, parse = nextIdAnnotations } = {}) {
  const first = unionAnnotations(lists);
  if (!first.length) return { line: pointer, passes: 0, segments: 0 };

  let ann = first;
  let line = `${pointer} ${ann.join(' ')}`;
  let passes = 1;
  for (; passes <= maxPasses; passes += 1) {
    const readBack = parse(line);
    if (readBack.length === new Set(readBack).size) break;
    ann = unionAnnotations([readBack]);
    line = `${pointer} ${ann.join(' ')}`;
  }

  const readBack = parse(line);
  if (readBack.length !== new Set(readBack).size) {
    throw new Error(
      `renderPointerLine: the pointer line still reads back with duplicate segments after ${maxPasses} passes `
      + `(${readBack.length} segments, ${new Set(readBack).size} unique). The line was NOT written. `
      + 'Fix the annotation prose by hand rather than letting a doubling line ship.',
    );
  }
  const lost = first.filter((g) => !line.includes(g));
  if (lost.length) {
    throw new Error(
      `renderPointerLine: converging the pointer line would drop ${lost.length} annotation segment(s) `
      + `of ${first.length}, the first being "${lost[0].slice(0, 120)}". The line was NOT written. `
      + 'The annotations are the record (DR-0011); segmentation may merge, prose may never be lost.',
    );
  }
  return { line, passes, segments: readBack.length };
}

/** Union annotation lists: the first list's order, then each later list's new
 * groups — the ones that come BEFORE its first shared group go to the front
 * (they are the newest, as every PR prepends), the rest to the end.
 *
 * The FIRST list is de-duplicated against itself too. It was not, so a list
 * that already carried repeats kept every one of them forever and the file
 * could never shrink no matter how often the resolver ran — the second-order
 * half of the 25.7 MB pointer line measured 2026-10-19. */
export function unionAnnotations(lists) {
  const seen = new Set();
  let merged = [...(lists[0] || [])].filter((g) => {
    if (seen.has(g)) return false;
    seen.add(g); return true;
  });
  for (const list of lists.slice(1)) {
    const have = new Set(merged);
    const firstShared = list.findIndex((g) => have.has(g));
    const head = []; const tail = [];
    list.forEach((g, i) => {
      if (have.has(g) || head.includes(g) || tail.includes(g)) return;
      (firstShared === -1 || i < firstShared ? head : tail).push(g);
    });
    merged = [...head, ...merged, ...tail];
  }
  return merged;
}

export function maxRowId(text) {
  let max = 0;
  for (const line of text.split('\n')) {
    const m = ROW_RE.exec(line);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max;
}

/** Pure. The annotation groups on the frozen history line (DR-1477). */
export function historyAnnotations(line) {
  return nextIdAnnotations(String(line).slice(HISTORY_PREFIX.length));
}

/**
 * Normalize a (marker-free) INDEX.md: DR rows de-duplicated by id (first kept),
 * all "**Next ID:**" lines folded into one at the first one's position, written
 * as the DERIVED pointer (DR-1477). `nextId` (default: highest row id + 1) is
 * no longer written anywhere; it is returned for the caller to report.
 *
 * WHERE THE OLD ANNOTATIONS GO. A branch cut before DR-1477 still rewrites the
 * old numbered line and may have prepended a note to it. That note is the
 * record (DR-0011), so it is moved onto the frozen history line, newest first,
 * and every group already there is kept as it was. A merge with no old-shape
 * line and one history line leaves the history line byte for byte.
 */
export function normalizeLedger(text, { nextId } = {}) {
  if (conflictMarkerLines(text).length) throw new Error('normalizeLedger: text still carries conflict markers');
  const lines = text.split('\n');
  // DR id -> the file its row links to. Two rows with the same id and the SAME
  // link are the one row arriving from both sides, which is the ordinary case
  // this resolver exists for. Two rows with the same id and DIFFERENT links are
  // two different decisions that claimed one number, which happened twice on
  // 2026-10-06 (DR-0762 vault vs L213, DR-0756 cameras vs the reader). Keeping
  // the first silently deleted a real decision from the ledger, so the resolver
  // now refuses and names both files and the number to use instead.
  const seen = new Map();
  const removedRows = [];
  const out = [];
  const annotationLists = [];
  const historyLists = [];
  let nextAt = -1;
  let historyAt = -1;
  let pointerLines = 0;
  for (const line of lines) {
    const row = ROW_RE.exec(line);
    if (row) {
      if (seen.has(row[1])) {
        const first = seen.get(row[1]);
        if (first !== row[2]) {
          throw new Error(
            `normalizeLedger: two different decisions claim DR-${row[1]} — ${first} and ${row[2]}. `
            + 'This is a number collision, not a duplicate row, and folding them would delete one '
            + `decision from the ledger. Renumber the newer file to DR-${String(maxRowId(text) + 1).padStart(4, '0')} `
            + '(its file name, its INDEX row and every reference to it), then run this again.\n'
            // THE NUMBER THIS REFUSAL NAMES IS A GUESS, AND IT WAS WRONG THREE
            // TIMES IN NINETY MINUTES. Measured 2026-10-22 on PR #2360: this
            // message said 1185 -> 1205 -> 1207 for one record, and every one
            // was already claimed by unlanded work from other sessions.
            // `maxRowId` reads what is ON DISK, and disk cannot see a branch
            // still in flight — DR-1079's exact finding, and the reason
            // claim-decision-number.mjs exists. The guess is KEPT (it is right
            // whenever nothing is in flight, and the suite pins it), but it no
            // longer reads as a verified free number. Saying so costs a
            // paragraph; following it blindly cost a renumber, a re-verified
            // tree and another CI cycle, three times over.
            + `\nCHECK THAT NUMBER BEFORE USING IT. DR-${String(maxRowId(text) + 1).padStart(4, '0')} is max-on-disk + 1,\n`
            + 'and disk cannot see a branch still in flight. On 2026-10-22 this refusal named three\n'
            + 'different targets for one record inside ninety minutes and every one was already\n'
            + 'claimed by unlanded work. Run this and use the number IT reports:\n'
            + '    node scripts/claim-decision-number.mjs\n'
            // THE ORDER IS PART OF THE CURE, and it was learned by failing it
            // three times on one record on 2026-10-15 (DR-1020's re-review
            // asked for the week's collision count; one record hit THREE in
            // ninety minutes). Renumbering mid-merge does not work, and the
            // reason is not obvious: THIS script reads git's merge STAGES, and
            // stage 2 is the branch's own commit, so it keeps seeing the old
            // file name no matter what the working tree says. Worse, with two
            // records holding the number every bare `DR-xxxx` citation is
            // ambiguous, so renumber-decision-record correctly refuses to
            // rewrite them and they must each be read by hand. Do it on a clean
            // tree and that whole class disappears: one record holds the
            // number, so the tool rewrites every citing file itself.
            + '\nDO IT IN THIS ORDER — renumbering mid-merge cannot work:\n'
            + '  1. git merge --abort\n'
            + `  2. node scripts/renumber-decision-record.mjs ${row[1]} ${String(maxRowId(text) + 1).padStart(4, '0')} --file <the record that moves>\n`
            + '     (on a clean tree only ONE record holds the number, so it rewrites every\n'
            + '      citing file for you; mid-merge it must refuse them as ambiguous)\n'
            // The paste-ready line is where the wrong number actually gets
            // used, so the caveat is repeated here instead of only above.
            + '      — and use that target ONLY if claim-decision-number.mjs agreed; otherwise its number\n'
            + '  3. commit that rename on its own, so it is reviewable\n'
            + '  4. git merge origin/main, then run this script again\n');
        }
        removedRows.push(`DR-${row[1]}`);
        continue;
      }
      seen.set(row[1], row[2]);
      out.push(line);
      continue;
    }
    if (NEXT_RE.test(line)) {
      // The derived line carries no annotations; an old-shape line's are kept.
      if (!isDerivedPointer(line)) annotationLists.push(nextIdAnnotations(line));
      pointerLines += 1;
      if (nextAt === -1) { nextAt = out.length; out.push(line); }
      continue;
    }
    if (isHistoryLine(line)) {
      historyLists.push(historyAnnotations(line));
      if (historyAt === -1) { historyAt = out.length; out.push(line); }
      continue;
    }
    out.push(line);
  }
  const id = nextId ?? maxRowId(text) + 1;
  // No pointer line at all: the rows still union. Nothing is invented here; a
  // ledger without its pointer is business-systems-guard's finding, and the
  // resolver runs that guard before it calls a merge resolved.
  if (nextAt !== -1) out[nextAt] = DERIVED_POINTER;
  let historyPasses = 0;
  let historySegments = historyLists.length ? historyLists[0].length : 0;
  const before = new Set(historyLists.flat());
  const arriving = [...new Set(annotationLists.flat())].filter((g) => !before.has(g));
  if (arriving.length || historyLists.length > 1) {
    // Old-shape notes first (they are the newest, as every PR prepended), then
    // the history as it stood. Rendered through renderPointerLine so the line
    // is proven to read back as written (DR-1292).
    const rendered = renderPointerLine(HISTORY_PREFIX, [...annotationLists, ...historyLists].filter((l) => l.length), {
      parse: historyAnnotations,
    });
    historyPasses = rendered.passes;
    historySegments = rendered.segments;
    if (historyAt === -1) {
      out.splice(nextAt + 1, 0, rendered.line);
    } else {
      out[historyAt] = rendered.line;
    }
  }
  return {
    text: out.join('\n'),
    removedRows,
    nextId: id,
    foldedNextIdLines: pointerLines,
    movedToHistory: arriving.length,
    pointerPasses: historyPasses,
    pointerSegments: historySegments,
  };
}

/** The whole INDEX resolution: union the hunks, then normalize. */
export function resolveLedgerText(conflictedText, { nextId } = {}) {
  return normalizeLedger(unionConflictHunks(conflictedText), { nextId });
}

export function nextIdFromDisk(decisionsDir) {
  let max = 0;
  for (const f of readdirSync(decisionsDir)) {
    const m = /^DR-(\d{4})-/.exec(f);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max + 1;
}

// -----------------------------------------------------------------------------
// The usage ledger (DR-1369).
// -----------------------------------------------------------------------------
/** Arrays of objects that are appended to and keyed by `id`. */
const USAGE_ID_LISTS = ['entries', 'sessions'];
/** Objects keyed by a name that is added to, never rewritten. */
const USAGE_KEY_MAPS = ['models'];

/**
 * Pure. Union two id-keyed lists, theirs (main) first, ours appended.
 *
 * Returns the merged list AND every id present on both sides whose content
 * DIFFERS. A differing id is never folded, because folding it is the exact
 * silent loss this whole function exists to stop: taking main as the base on
 * 2026-11-06 discarded a correction of mine to the `ll283` entry — the clause
 * DR-1355 added to say an earlier sentence was false — and I restored it by
 * hand twice before noticing the pattern. The second time the answer was the
 * OPPOSITE: main held the correction and five branches held stale copies, so
 * reflexively keeping "ours" would have undone it. Neither side is reliably
 * right, which means no rule can pick, which means the caller must refuse.
 */
export function unionById(theirs = [], ours = [], key = 'id') {
  const byId = new Map(theirs.map((e) => [e[key], e]));
  const merged = [...theirs];
  const added = [];
  const differ = [];
  for (const e of ours) {
    const mine = byId.get(e[key]);
    if (mine === undefined) {
      merged.push(e);
      added.push(e[key]);
    } else if (JSON.stringify(mine) !== JSON.stringify(e)) {
      differ.push(e[key]);
    }
  }
  return { merged, added, differ };
}

/**
 * Pure. Drop an entry that stands TWICE with the same content (DR-1886).
 *
 * A lesson rides two branches: its own pull request and a branch that carries
 * it with others. Each places its ledger line at the slot read from the id, but
 * the table is a different length on each side, so the slots differ. When the
 * lesson merges on its own and main is then merged into the carrying branch,
 * git sees two different insertions and merges the file CLEANLY as text: no
 * conflict, so step 3 never runs, and the entry stands twice. `--check` then
 * fails on "duplicate id" and a full CI cycle is spent learning it. MEASURED
 * 2026-12-15 on #3120: L386, L388 and L398, one cycle each.
 *
 * The same id with the same content is one fact written twice: the first is
 * kept. The same id with DIFFERENT content is two claims, and no rule can pick
 * (see unionById), so it is left in place and named in `differ`.
 */
export function dropDoubledUsageEntries(text) {
  const ledger = JSON.parse(text);
  const dropped = [];
  const differ = [];
  for (const field of USAGE_ID_LISTS) {
    if (!Array.isArray(ledger[field])) continue;
    const seen = new Map();
    const kept = [];
    for (const e of ledger[field]) {
      const first = seen.get(e.id);
      if (first === undefined) {
        seen.set(e.id, e);
        kept.push(e);
      } else if (JSON.stringify(first) === JSON.stringify(e)) {
        dropped.push(`${field}/${e.id}`);
      } else {
        differ.push(`${field}/${e.id}`);
        kept.push(e);
      }
    }
    ledger[field] = kept;
  }
  return { text: dropped.length ? `${JSON.stringify(ledger, null, 2)}\n` : text, dropped, differ };
}

/**
 * Pure. Union two usage ledgers. Returns `{ text, added, differ }` on success,
 * or `{ differ }` with entries in it when the sides disagree about something
 * that already existed — the caller refuses on a non-empty `differ`.
 *
 * The output is the writer's own serialization (`--add`'s), which is also what
 * `canonicalFault` in scripts/ai-usage-ledger.mjs now requires on disk: a
 * resolution that re-escaped the file would hand the next branch the same
 * four flipping lines this change exists to remove.
 */
export function unionUsageLedgerText(theirsText, oursText) {
  const theirs = JSON.parse(theirsText);
  const ours = JSON.parse(oursText);
  const out = { ...theirs };
  const added = [];
  const differ = [];

  for (const field of USAGE_ID_LISTS) {
    if (!Array.isArray(theirs[field]) || !Array.isArray(ours[field])) {
      if (JSON.stringify(theirs[field]) !== JSON.stringify(ours[field])) differ.push(`${field} (not a list on both sides)`);
      continue;
    }
    const r = unionById(theirs[field], ours[field]);
    out[field] = r.merged;
    added.push(...r.added.map((id) => `${field}/${id}`));
    differ.push(...r.differ.map((id) => `${field}/${id}`));
  }

  for (const field of USAGE_KEY_MAPS) {
    const t = theirs[field] || {};
    const o = ours[field] || {};
    const map = { ...t };
    for (const [name, value] of Object.entries(o)) {
      if (!(name in t)) { map[name] = value; added.push(`${field}/${name}`); }
      else if (JSON.stringify(t[name]) !== JSON.stringify(value)) differ.push(`${field}/${name}`);
    }
    out[field] = map;
  }

  // Everything else is a single value both sides are supposed to agree on.
  const scalars = new Set([...Object.keys(theirs), ...Object.keys(ours)]
    .filter((k) => !USAGE_ID_LISTS.includes(k) && !USAGE_KEY_MAPS.includes(k)));
  for (const k of scalars) {
    if (JSON.stringify(theirs[k]) !== JSON.stringify(ours[k])) differ.push(k);
    if (!(k in out)) out[k] = ours[k];
  }

  if (differ.length) return { differ, added };
  const ids = out.entries.map((e) => e.id);
  if (ids.length !== new Set(ids).size) return { differ: ['entries (duplicate id after union)'], added };
  return { text: `${JSON.stringify(out, null, 2)}\n`, added, differ: [] };
}

// -----------------------------------------------------------------------------
// The two budget ratchets (DR-1342 workflow lines, DR-1339 file sizes).
// -----------------------------------------------------------------------------

/**
 * Union an append-only `raises` history and RE-BASE our new entries onto the
 * chain main actually has.
 *
 * WHY RE-BASING AND NOT A PLAIN UNION. A raise entry is not a free-standing
 * row like a usage entry: it is a LINK in a chain, `from` the ceiling before
 * the change and `to` the ceiling after. Both sides branched from the same
 * `from`, so a plain union yields two entries claiming the same predecessor
 * and a ceiling that counts only one of the two changes. What stays true
 * across the merge is not the numbers but the DELTA -- how many lines our own
 * change added -- so our entry is re-based: `from` becomes the chain's current
 * end and `to` becomes that plus our delta.
 *
 * THIS IS NOT A NEW RULE. workflow-budget.json already records it done by hand
 * twice, in its own prose: "First written as 22413 -> 22659 against the main of
 * the hour; after merging main (DR-1363's three lines raised it to 22416) the
 * same change is 22416 -> 22662, which is the measured total and not above it."
 * (DR-1374's entry; DR-1363's says the same.) MEASURED: resolving these two
 * files by hand on 2026-11-09 took both re-basings and a re-measure, and got
 * the arithmetic right only because the numbers were small.
 *
 * WHAT THIS FUNCTION REFUSES TO DO. It never sets a ceiling. It leaves the
 * ceiling at what the chain predicts and lets the guard's own `--generate`
 * lower it to the measurement (both generators are down-only: `Math.min` in
 * workflow-register.mjs, `regenerate` in file-budget-guard.mjs) and the guard's
 * own check judge it. So a ceiling can only RISE here by as much as a raise
 * entry with a human's reason explains; an unexplained rise fails the guard and
 * the resolver reports that instead of papering over it. Inventing a ceiling is
 * the one thing that would make this resolver dangerous, since every other open
 * branch's resolution runs through it.
 *
 * IT ALSO DOES NOT TOUCH PROSE. A re-based entry's `reason`/`why` may still
 * recite the pre-merge numbers. Per DR-1362 decision 2 a stale mention a tool
 * cannot disambiguate is REPORTED, never rewritten -- rewriting prose by number
 * is the exact fault that record exists to name -- so the caller prints the
 * old and new numbers and the author says it in words if it matters.
 *
 * @param {string} baseText   stage 1: the common ancestor.
 * @param {string} theirsText stage 3: main.
 * @param {string} oursText   stage 2: this branch.
 * @param {{raiseKey: string, ceiling: string, perKey: boolean}} spec
 * @returns {{text?: string, rebased: string[], added: string[], differ: string[]}}
 */
export function unionBudgetText(baseText, theirsText, oursText, spec) {
  const base = JSON.parse(baseText);
  const theirs = JSON.parse(theirsText);
  const ours = JSON.parse(oursText);
  const differ = [];
  const added = [];
  const rebased = [];

  const list = (d) => (Array.isArray(d.raises) ? d.raises : null);
  if (!list(base) || !list(theirs) || !list(ours)) {
    return { differ: ['raises (not a list on all three sides)'], added, rebased };
  }

  // `raises` is append-only, so the ancestor must be a PREFIX of both sides.
  // When it is not, someone edited history and no rule can say which edit wins.
  const prefixOf = (side) =>
    JSON.stringify(side.raises.slice(0, base.raises.length)) === JSON.stringify(base.raises);
  if (!prefixOf(theirs)) differ.push('raises (main rewrote an existing entry, so it is not append-only)');
  if (!prefixOf(ours)) differ.push('raises (this branch rewrote an existing entry, so it is not append-only)');
  if (differ.length) return { differ, added, rebased };

  const theirsNew = theirs.raises.slice(base.raises.length);
  const oursNew = ours.raises.slice(base.raises.length);
  const kept = [...base.raises, ...theirsNew];

  // Where the kept chain ENDS per subject — the FALLBACK, not the authority
  // (see the ordering comment in the loop). For file budgets each file has its
  // own chain; for workflow lines there is one global chain.
  const subject = (e) => (spec.perKey ? String(e[spec.raiseKey] ?? '') : '');
  const chainEnd = new Map();
  for (const e of kept) chainEnd.set(subject(e), e.to);
  // `endOf` is the RUNNING value per subject: seeded once below from the
  // ceiling (the authority) and advanced by each of our entries, so a second
  // entry on the same subject lands on the first's `to` and not on the ceiling
  // again. Seeding lazily, not here, keeps "main has never seen this" visible.
  const endOf = new Map();

  const mine = [];
  for (const e of oursNew) {
    const key = subject(e);
    if (typeof e.from !== 'number' || typeof e.to !== 'number') {
      differ.push(`raises/${key || 'totalLines'} (an entry's from/to is not a number)`);
      continue;
    }
    // Where this entry lands, in order of authority:
    //   1. THE CEILING main carries for this subject;
    //   2. the last `to` in the kept chain for it;
    //   3. our own `from`, unchanged.
    //
    // THE CEILING COMES FIRST, AND THIS ORDER WAS WRONG ONCE. It read chain
    // first, and a REAL conflict caught it the same day (sov72 merging main,
    // scripts/file-budgets.json): our raise was on sovereign-ai-class.js, a
    // file main never touched, and the kept chain's last entry for it ends at
    // 10289 while main's ceiling is 10624 — the raise history was 335 lines
    // BEHIND what the guard enforces. Landing on the chain produced
    // 10624 -> 10688 and file-budget-guard refused it: "11023 lines, over its
    // ceiling of 10688". WHY the chain can be stale: `--generate` lowers a
    // ceiling down-only WITHOUT writing a raise entry, so `raises` is history
    // and commentary while the CEILING is the number the guard actually
    // enforces. Re-basing onto commentary is how a ratchet moves by accident.
    //
    // (3) is not a guess. Having neither (1) nor (2) is positive evidence that
    // main has never seen this subject — a file only this branch pushed over
    // the new-file line — so there is nothing to re-base onto and nothing to
    // re-base: our entry already starts in the right place. Either way the
    // guard below measures and judges, so this cannot pass an unexplained
    // ceiling.
    let landing = endOf.get(key); // already advanced by an earlier entry of ours
    if (typeof landing !== 'number') {
      const ceiling = startFromCeiling(theirs, spec, key);
      landing = typeof ceiling === 'number' ? ceiling : chainEnd.get(key);
    }
    const from = typeof landing === 'number' ? landing : e.from;
    const delta = e.to - e.from;
    const to = from + delta;
    if (to !== e.to || from !== e.from) {
      rebased.push(`${key || 'totalLines'}: ${e.from} -> ${e.to} becomes ${from} -> ${to}` +
        ` (delta ${delta >= 0 ? '+' : ''}${delta} kept)`);
    } else {
      added.push(`${key || 'totalLines'}: ${from} -> ${to}`);
    }
    endOf.set(key, to);
    mine.push({ ...e, from, to });
  }
  if (differ.length) return { differ, added, rebased };

  const out = { ...theirs, raises: [...kept, ...mine] };

  // Carry the ceiling the CHAIN now predicts -- never a measurement, and never
  // higher than the entries above explain. The guard's own --generate lowers it
  // to the real size and the guard's own check fails an unexplained rise.
  if (spec.perKey) {
    const ceilings = { ...theirs[spec.ceiling] };
    for (const [key, end] of endOf) if (key && key in ceilings) ceilings[key] = end;
    // A file this branch budgeted that main does not know about yet is ours to add.
    for (const [key, value] of Object.entries(ours[spec.ceiling] || {})) {
      if (!(key in ceilings)) { ceilings[key] = endOf.has(key) ? endOf.get(key) : value; added.push(`${spec.ceiling}/${key}`); }
    }
    out[spec.ceiling] = ceilings;
  } else if (endOf.has('')) {
    out[spec.ceiling] = endOf.get('');
  }

  return { text: `${JSON.stringify(out, null, 2)}\n`, added, rebased, differ: [] };
}

function startFromCeiling(theirs, spec, key) {
  const c = theirs[spec.ceiling];
  if (spec.perKey) return c && typeof c[key] === 'number' ? c[key] : null;
  return typeof c === 'number' ? c : null;
}

// -----------------------------------------------------------------------------
// Git plumbing.
// -----------------------------------------------------------------------------
function git(args, opts = {}) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts });
}

function stage(n, path, cwd) {
  const r = spawnSync('git', ['show', `:${n}:${path}`], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
}

/** 3-way text merge of the index stages with standard markers (no config). */
function mergeStages(path, cwd) {
  const base = stage(1, path, cwd) ?? '';
  const ours = stage(2, path, cwd);
  const theirs = stage(3, path, cwd);
  if (ours === null || theirs === null) return null; // modify/delete: not ours to guess
  const dir = mkdtempSync(join(tmpdir(), 'ledger-'));
  try {
    writeFileSync(join(dir, 'ours'), ours);
    writeFileSync(join(dir, 'base'), base);
    writeFileSync(join(dir, 'theirs'), theirs);
    const r = spawnSync('git', ['merge-file', '-p', '-L', 'ours', '-L', 'base', '-L', 'theirs',
      join(dir, 'ours'), join(dir, 'base'), join(dir, 'theirs')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (r.status < 0 || r.status === null || r.status > 127) throw new Error(`git merge-file failed: ${r.stderr}`);
    return r.stdout;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function isTextFile(abs) {
  try {
    if (!statSync(abs).isFile()) return false;
    const buf = readFileSync(abs);
    return !buf.subarray(0, 8000).includes(0);
  } catch { return false; }
}

/**
 * The files whose content THIS resolution produced: every file that was in
 * conflict when it started, plus the two ledger files it writes. NOT every
 * file the merge brought in — main carries files with markers on purpose
 * (this script's own test fixture, ledger-conflict-1793.txt), and scanning
 * those refused every PR merge on the first live run (2026-09-25, #1793,
 * #1802, #1808, #1809, #1811, #1814). A clean auto-merge never writes a marker;
 * a marker can only come from a hunk someone resolved.
 */
function resolvedFiles(unmergedAtStart) {
  return [...new Set([...unmergedAtStart, ...RESOLVED_FILES])];
}

export function resolveInTree(cwd, { log = console.log, err = console.error } = {}) {
  const unmerged = [...new Set(git(['diff', '--name-only', '--diff-filter=U'], { cwd }).split('\n').filter(Boolean))];
  const others = unmerged.filter((f) => !RESOLVED_FILES.includes(f));
  if (others.length) {
    err(`resolve-ledger-conflicts: REFUSED — files other than the ${RESOLVED_FILES.length} ledger files are in conflict:`);
    for (const f of others) err(`  - ${f}`);
    return { code: 2, others };
  }

  // 1. INDEX.md
  const indexAbs = join(cwd, LEDGER_INDEX);
  if (existsSync(indexAbs) || unmerged.includes(LEDGER_INDEX)) {
    let text;
    if (unmerged.includes(LEDGER_INDEX)) {
      text = mergeStages(LEDGER_INDEX, cwd);
      if (text === null) {
        err(`resolve-ledger-conflicts: REFUSED — ${LEDGER_INDEX} was deleted on one side; that is a human's call.`);
        return { code: 2, others: [LEDGER_INDEX] };
      }
    } else {
      text = readFileSync(indexAbs, 'utf8');
    }
    const nextId = nextIdFromDisk(join(cwd, 'docs/decisions'));
    const r = resolveLedgerText(text, { nextId });
    writeFileSync(indexAbs, r.text);
    git(['add', '--', LEDGER_INDEX], { cwd });
    log(`INDEX.md: pointer derived (next on disk DR-${String(nextId).padStart(4, '0')}), ${r.foldedNextIdLines} Next-ID line(s) folded into one` +
      (r.movedToHistory ? `, ${r.movedToHistory} old-shape annotation(s) kept on the history line` : '') +
      (r.removedRows.length ? `, duplicate rows dropped: ${r.removedRows.join(', ')}` : ', no duplicate rows') + '.');
  }

  // 2. legibility-health.json — always regenerated from the merged sources.
  const guard = join(cwd, 'scripts/legibility-guard.mjs');
  if (existsSync(guard)) {
    if (unmerged.includes(LEGIBILITY_HEALTH)) git(['checkout', '--ours', '--', LEGIBILITY_HEALTH], { cwd });
    const r = spawnSync(process.execPath, [guard, '--health'], { cwd, encoding: 'utf8' });
    if (r.status !== 0) {
      err(`resolve-ledger-conflicts: FAIL — legibility-guard --health exited ${r.status}\n${r.stdout}${r.stderr}`);
      return { code: 1 };
    }
    git(['add', '--', LEGIBILITY_HEALTH], { cwd });
    log(`legibility-health.json: regenerated (${r.stdout.trim().split('\n').pop()})`);
  } else if (unmerged.includes(LEGIBILITY_HEALTH)) {
    err('resolve-ledger-conflicts: FAIL — legibility-health.json conflicts but scripts/legibility-guard.mjs is missing.');
    return { code: 1 };
  }

  // 3. ai-usage-ledger.json — unioned by id, never merged as text (DR-1369).
  if (unmerged.includes(USAGE_LEDGER)) {
    const theirs = stage(3, USAGE_LEDGER, cwd);
    const ours = stage(2, USAGE_LEDGER, cwd);
    if (theirs === null || ours === null) {
      err(`resolve-ledger-conflicts: REFUSED — ${USAGE_LEDGER} was deleted on one side; that is a human's call.`);
      return { code: 2, others: [USAGE_LEDGER] };
    }
    let r;
    try {
      r = unionUsageLedgerText(theirs, ours);
    } catch (e) {
      err(`resolve-ledger-conflicts: REFUSED — ${USAGE_LEDGER} does not parse as JSON on one side: ${e.message}`);
      return { code: 2, others: [USAGE_LEDGER] };
    }
    if (r.differ.length) {
      err(`resolve-ledger-conflicts: REFUSED — both sides changed the SAME part of ${USAGE_LEDGER}:`);
      for (const d of r.differ) err(`  - ${d}`);
      err('');
      err('A two-sided APPEND unions safely; a two-sided EDIT does not, and no rule');
      err('can pick the right one. On 2026-11-06 keeping main silently dropped a');
      err("correction, and keeping ours would have undone the same correction once");
      err('main had it. Read both sides and resolve this file by hand:');
      err(`  git show :2:${USAGE_LEDGER}   # ours`);
      err(`  git show :3:${USAGE_LEDGER}   # main`);
      return { code: 2, others: [USAGE_LEDGER] };
    }
    writeFileSync(join(cwd, USAGE_LEDGER), r.text);
    git(['add', '--', USAGE_LEDGER], { cwd });
    log(`ai-usage-ledger.json: unioned by id — ${r.added.length} of ours appended` +
      (r.added.length ? ` (${r.added.join(', ')})` : '') + '.');
  }

  // 3b. The same ledger, merged CLEANLY as text, can hold one entry twice
  //     (DR-1886). Nothing above ran for it, because git reported no conflict.
  if (!unmerged.includes(USAGE_LEDGER) && existsSync(join(cwd, USAGE_LEDGER))) {
    let d = null;
    try {
      d = dropDoubledUsageEntries(readFileSync(join(cwd, USAGE_LEDGER), 'utf8'));
    } catch {
      // Not JSON: the ledger's own --check below says so, in its own words.
    }
    if (d && d.dropped.length) {
      writeFileSync(join(cwd, USAGE_LEDGER), d.text);
      git(['add', '--', USAGE_LEDGER], { cwd });
      log(`ai-usage-ledger.json: ${d.dropped.length} entry(ies) stood twice with the same content, one kept (${d.dropped.join(', ')}).`);
    }
    if (d && d.differ.length) {
      err(`resolve-ledger-conflicts: ${USAGE_LEDGER} holds an id twice with DIFFERENT content (${d.differ.join(', ')}); left for a hand.`);
    }
  }

  // 4. The two budget ratchets — history unioned and re-based here, the CEILING
  //    left to each guard's own generator and checker (see unionBudgetText).
  for (const [path, spec] of Object.entries(BUDGET_SPECS)) {
    if (!unmerged.includes(path)) continue;
    const b = stage(1, path, cwd);
    const theirs = stage(3, path, cwd);
    const ours = stage(2, path, cwd);
    if (b === null || theirs === null || ours === null) {
      err(`resolve-ledger-conflicts: REFUSED — ${path} was added or deleted on one side; that is a human's call.`);
      return { code: 2, others: [path] };
    }
    let r;
    try {
      r = unionBudgetText(b, theirs, ours, spec);
    } catch (e) {
      err(`resolve-ledger-conflicts: REFUSED — ${path} does not parse as JSON on one side: ${e.message}`);
      return { code: 2, others: [path] };
    }
    if (r.differ.length) {
      err(`resolve-ledger-conflicts: REFUSED — ${path} cannot be unioned:`);
      for (const d of r.differ) err(`  - ${d}`);
      err('');
      err('A raise history is append-only, and a re-base needs an unbroken chain to');
      err('land on. Read both sides and resolve this file by hand:');
      err(`  git show :2:${path}   # ours`);
      err(`  git show :3:${path}   # main`);
      return { code: 2, others: [path] };
    }
    writeFileSync(join(cwd, path), r.text);

    // The guard measures; we do not. --generate is down-only on both guards, so
    // it can lower the ceiling to the real size but never raise it past what a
    // raise entry explains; then the guard's own check judges the result.
    const own = BUDGET_GUARDS[path];
    const script = join(cwd, own.script);
    if (!existsSync(script)) {
      err(`resolve-ledger-conflicts: FAIL — ${path} conflicts but ${own.script} is missing, so nothing can measure it.`);
      return { code: 1 };
    }
    const before = JSON.parse(r.text)[spec.ceiling];
    const gen = spawnSync(process.execPath, [script, '--generate'], { cwd, encoding: 'utf8' });
    if (gen.status !== 0) {
      err(`resolve-ledger-conflicts: FAIL — ${own.script} --generate exited ${gen.status}\n${gen.stdout}${gen.stderr}`);
      return { code: 1 };
    }
    const chk = spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' });
    if (chk.status !== 0) {
      err(`resolve-ledger-conflicts: REFUSED — the merged tree is OVER the ceiling in ${path}:`);
      err(`${chk.stdout}${chk.stderr}`.trimEnd());
      err('');
      err('The history unioned cleanly, so this is not a merge question: the merged');
      err('tree is bigger than every raise entry in it explains. A raise needs a');
      err("human's reason, which is what the guard's own message asks for. Add the");
      err(`entry to ${path} by hand, or bring the tree back under the ceiling.`);
      return { code: 2, others: [path] };
    }
    git(['add', '--', path], { cwd });
    const after = JSON.parse(readFileSync(join(cwd, path), 'utf8'))[spec.ceiling];
    const lowered = JSON.stringify(before) !== JSON.stringify(after);
    log(`${path.split('/').pop()}: raises unioned — ${r.added.length} appended, ${r.rebased.length} re-based` +
      (lowered ? `; ${own.script.split('/').pop()} --generate then re-froze the ceiling lower (down-only)` : '') + '.');
    // DR-1362 decision 2: report the moved numbers, never rewrite the prose.
    for (const line of r.rebased) {
      log(`  re-based ${line}`);
      log("    its reason/why may still recite the old numbers — a tool must not rewrite prose by number (DR-1362); say it in words if it matters.");
    }
  }

  // 5. learn-discover-index.json — regenerated from the merged lesson sources, never merged as text (DR-1770).
  if (unmerged.includes(LEARN_DISCOVER_INDEX)) {
    git(['checkout', '--theirs', '--', LEARN_DISCOVER_INDEX], { cwd });
    const r = regenerateDiscoverIndex(cwd, { log });
    if (!r.ok) {
      err(`resolve-ledger-conflicts: FAIL — ${LEARN_DISCOVER_INDEX} could not be regenerated: ${r.why}`);
      return { code: 1 };
    }
    git(['add', '--', LEARN_DISCOVER_INDEX], { cwd });
    log(`learn-discover-index.json: regenerated from the merged lessons (${r.why}).`);
  }

  // 6. Verify, loudly.
  const still = git(['diff', '--name-only', '--diff-filter=U'], { cwd }).split('\n').filter(Boolean);
  if (still.length) {
    err(`resolve-ledger-conflicts: FAIL — still unmerged: ${still.join(', ')}`);
    return { code: 1 };
  }
  const marked = [];
  for (const f of resolvedFiles(unmerged)) {
    const abs = join(cwd, f);
    if (!isTextFile(abs)) continue;
    const at = conflictMarkerLines(readFileSync(abs, 'utf8'));
    if (at.length) marked.push(`${f}:${at.join(',')}`);
  }
  if (marked.length) {
    err('resolve-ledger-conflicts: FAIL — conflict markers left behind:');
    for (const m of marked) err(`  - ${m}`);
    return { code: 1, marked };
  }
  const bsg = join(cwd, 'scripts/business-systems-guard.mjs');
  if (!existsSync(bsg)) {
    err('resolve-ledger-conflicts: FAIL — scripts/business-systems-guard.mjs is missing; the ledger cannot be verified.');
    return { code: 1 };
  }
  const g = spawnSync(process.execPath, [bsg], { cwd, encoding: 'utf8' });
  if (g.status !== 0) {
    err(`resolve-ledger-conflicts: FAIL — business-systems-guard did not pass:\n${g.stdout}${g.stderr}`);
    return { code: 1 };
  }
  log(g.stdout.trim());

  // The usage ledger has its own validator; a union that produced an unsound
  // file must not be reported as a resolution (DR-1369). Verified whenever the
  // file was touched by this merge at all, not only when it conflicted.
  const usage = join(cwd, 'scripts/ai-usage-ledger.mjs');
  if (existsSync(usage) && existsSync(join(cwd, USAGE_LEDGER))) {
    const u = spawnSync(process.execPath, [usage], { cwd, encoding: 'utf8' });
    if (u.status !== 0) {
      err(`resolve-ledger-conflicts: FAIL — ai-usage-ledger --check did not pass after the union:\n${u.stdout}${u.stderr}`);
      return { code: 1 };
    }
    log(u.stdout.trim());
  }

  log('resolve-ledger-conflicts: OK — ledger files resolved, zero conflict markers, guards green.');
  return { code: 0 };
}

// -----------------------------------------------------------------------------
// CLI.
// -----------------------------------------------------------------------------
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const args = process.argv.slice(2);
  if (args[0] === '--driver') {
    // git merge driver: %O (base) %A (ours; the result goes here) %B (theirs)
    const [, O, A, B] = args;
    const r = spawnSync('git', ['merge-file', '-p', '-L', 'ours', '-L', 'base', '-L', 'theirs', A, O, B],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (r.status === null || r.status > 127) { console.error(`dr-ledger driver: git merge-file failed: ${r.stderr}`); process.exit(1); }
    try {
      writeFileSync(A, resolveLedgerText(r.stdout).text);
      process.exit(0);
    } catch (e) {
      // Leave a normal conflict for a human rather than write a guess.
      console.error(`dr-ledger driver: ${e.message}`);
      writeFileSync(A, r.stdout);
      process.exit(1);
    }
  }
  const cwd = git(['rev-parse', '--show-toplevel']).trim();
  process.exit(resolveInTree(cwd).code);
}
