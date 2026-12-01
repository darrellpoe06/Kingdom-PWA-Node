#!/usr/bin/env node
// =============================================================================
// tests-touching — the test files a change can break, including the ones no
// module graph can see (DR-1771)
// =============================================================================
// MEASURED 2026-12-01. Three times in one session I pushed and CI found a test
// I could have run: the DR-1748 UI flip (three files), a lesson's claim about
// `lesson_writer.py` (sov91), and a record missing a heading (decision-chain).
// Each time I ran `verify:gates` plus a hand-picked few, because the full suite
// "is slow". Then I measured it: **80 minutes, 2189 files, 41,401 tests.** So
// "always run everything" is not a usable rule, and the real gap is SELECTION.
//
// `vitest --changed <ref>` already covers what the MODULE GRAPH links. It cannot
// cover this repo's other large class: a test that reads a source file as DATA.
//   - `sovereign-ai-sov91-verses.test.js` readFileSync's
//     'infra/nas-lesson-builder/lesson_writer.py' — a string, not an import.
//   - `decision-chain.test.js` reads the records through
//     join(__dirname, '..','..','..','docs','decisions') — the path never
//     appears as one string at all.
// Those are the "is every claim still true of the records" tests, so the blind
// spot sits exactly where a quiet break costs most.
//
// SELECTION, deliberately narrow (measured on this branch: 70 changed files ->
// 515 of 2189 test files, a wide branch that touched ChurchLearn.jsx; a
// single-file change selects a handful):
//   1. the test file itself changed;
//   2. its text holds a changed file's full repo-relative path;
//   3. its text holds a changed file's basename — unless that basename is one
//      of the GENERIC few that appear everywhere and would select the world;
//   4. the changed file lives in a COLLECTION directory, whose tests read the
//      whole folder, and the test reaches it by segments: `docs\W+decisions`
//      matches both 'docs/decisions' and "'docs', 'decisions'".
// Rule 4 is a named list, NOT every ancestor: applying it to every ancestor
// selected 647 files, which is a selector nobody would run.
//
//   node scripts/tests-touching.mjs [--base origin/main] [--json]
//
// It only ever PRINTS; it runs nothing and changes nothing.
// =============================================================================
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'app', 'src');

/** Basenames that say nothing about which tests care (they are everywhere). */
export const GENERIC = new Set(['package.json', 'package-lock.json', 'INDEX.md', 'ci.yml', 'README.md']);

/** Folders whose tests read the WHOLE folder, so a new file in them matters. */
export const COLLECTIONS = ['docs/decisions', 'docs/99-session-notes', 'app/public/bible/kjv', 'infra/supabase/migrations-auto', '.github/workflows'];

const git = (args) => {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  } catch {
    return '';
  }
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isTest = (p) => /\.test\.(js|jsx)$/.test(p);

/** Pure. Every repo-relative path this branch changed, committed or not. */
export function changedPaths(base = 'origin/main', run = git) {
  const out = new Set();
  for (const spec of [
    ['diff', '--name-only', `${base}...HEAD`],
    ['diff', '--name-only', 'HEAD'],
    ['ls-files', '--others', '--exclude-standard'],
  ]) {
    for (const line of run(spec).split('\n')) if (line.trim()) out.add(line.trim());
  }
  return [...out].sort();
}

/** Pure. The text patterns that mean "this test reads or imports that file". */
export function patternsFor(p) {
  const pats = [p];
  const b = basename(p);
  if (!GENERIC.has(b)) pats.push(b);
  for (const dir of COLLECTIONS) {
    if (!p.startsWith(dir + '/')) continue;
    const seg = dir.split('/');
    const last = seg[seg.length - 1];
    const prev = seg.length > 1 ? seg[seg.length - 2] : null;
    pats.push(prev ? new RegExp(`${esc(prev)}\\W+${esc(last)}`) : new RegExp(esc(last)));
  }
  return pats;
}

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e !== 'node_modules') walk(p, out);
    } else if (isTest(e)) out.push(p);
  }
  return out;
}

/** Pure. Which of `testFiles` a change to `changed` can break. */
export function selectTests(changed, testFiles, read) {
  const pats = changed.filter((p) => !isTest(p)).flatMap(patternsFor);
  const hit = new Set();
  for (const t of testFiles) {
    const rel = relative(ROOT, t).split('\\').join('/');
    if (changed.includes(rel)) {
      hit.add(rel);
      continue;
    } // a changed test runs
    let src = '';
    try {
      src = read(t);
    } catch {
      continue;
    }
    for (const pat of pats) {
      if (typeof pat === 'string' ? src.includes(pat) : pat.test(src)) {
        hit.add(rel);
        break;
      }
    }
  }
  return [...hit].sort();
}

function main(argv) {
  const bi = argv.indexOf('--base');
  const base = bi >= 0 ? argv[bi + 1] : 'origin/main';
  const changed = changedPaths(base);
  const picked = selectTests(changed, walk(SRC), (f) => readFileSync(f, 'utf8'));
  if (argv.includes('--json')) {
    process.stdout.write(JSON.stringify({ base, changed: changed.length, tests: picked }, null, 2) + '\n');
    return;
  }
  if (!picked.length) {
    console.log(`tests-touching: ${changed.length} changed file(s) since ${base}; no test reads or imports any of them.`);
    return;
  }
  console.error(`tests-touching: ${changed.length} changed file(s) since ${base} -> ${picked.length} test file(s)`);
  for (const t of picked) console.log(t.replace(/^app\//, ''));
}

if (process.argv[1] && process.argv[1].endsWith('tests-touching.mjs')) main(process.argv.slice(2));
