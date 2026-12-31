#!/usr/bin/env node
/* global process, console */
// =============================================================================
// ensure-learn-discover-index.mjs (DR-1889)
//
// app/src/lib/learn-discover-index.json is DERIVED from the lesson sources and
// is no longer committed. Every lesson branch used to carry its own copy, and
// two lessons of one course each added a line at the same place in the file's
// catalog-order section, so lessons landing one after another put each other
// into conflict and restarted an hour or more of CI. MEASURED 2026-12-15: of 15
// open lesson pull requests landed in sequence, 6 collided in this file.
//
// A file nobody commits cannot collide. This step makes it wherever the app is
// run, built or tested:
//   npm run dev / npm run build      (predev, prebuild in app/package.json)
//   any vitest run                   (globalSetup in app/vitest.config.js)
//   CI                               (the same hooks, on a clean checkout)
//
// It derives only when it must: the file is missing, or something it is derived
// from is newer than it. The derivation itself stays in
// scripts/derive-learn-discover-index.mjs, unchanged.
//
//   node scripts/ensure-learn-discover-index.mjs            # derive if missing or stale
//   node scripts/ensure-learn-discover-index.mjs --why      # say which, derive nothing
// =============================================================================
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const INDEX = 'app/src/lib/learn-discover-index.json';
export const SHELF = 'app/src/lib/learn-shelf.json'; // written with it (DR-2459)
export const POINTS = 'app/src/lib/lesson-points.json'; // the main point of every lesson another names (DR-2595)
export const FIRST = 'app/public/lesson-first'; // one small file for each lesson, written with it (DR-2460)
export const DERIVER = 'scripts/derive-learn-discover-index.mjs';
// Everything the deriver reads: the lesson sources and its own two inputs.
export const SOURCES = ['app/src/lib', DERIVER, 'scripts/learn-discover-weights.json'];

/** Newest modification time under a path, skipping the index itself. */
export function newestMtime(abs, skip) {
  if (abs === skip || !existsSync(abs)) return 0;
  const st = statSync(abs);
  if (!st.isDirectory()) return st.mtimeMs;
  let newest = 0;
  for (const name of readdirSync(abs)) newest = Math.max(newest, newestMtime(join(abs, name), skip));
  return newest;
}

/** Pure but for the file system: why the index must be derived, or null when it is current. */
export function whyDerive(root = ROOT) {
  const out = join(root, INDEX);
  if (!existsSync(out)) return 'the index is not here yet';
  if (!existsSync(join(root, SHELF))) return 'the shelf is not here yet';
  if (!existsSync(join(root, POINTS))) return 'the main points of the named lessons are not here yet';
  if (!existsSync(join(root, FIRST))) return 'the lessons that open by themselves are not here yet';
  if (!existsSync(join(root, 'app/src/lib/trivia-questions.json'))) return 'the trivia questions are not here yet'; // DR-2598
  const made = statSync(out).mtimeMs;
  for (const s of SOURCES) {
    if (newestMtime(join(root, s), out) > made) return `${s} changed after the index was made`;
  }
  return null;
}

/** Derive the index if it is missing or stale. Returns { derived, why }. Throws when the deriver fails. */
export function ensureDiscoverIndex(root = ROOT, { log = console.log } = {}) {
  const why = whyDerive(root);
  if (why === null) return { derived: false, why: 'current' };
  const app = join(root, 'app');
  const viteNode = join(app, 'node_modules', '.bin', 'vite-node');
  if (!existsSync(viteNode)) {
    throw new Error(`ensure-learn-discover-index: ${why}, and app/node_modules is not installed (run npm ci in app/).`);
  }
  log(`learn-discover-index: ${why}; deriving it from the lessons.`);
  const r = spawnSync(viteNode, [join('..', DERIVER)], { cwd: app, encoding: 'utf8', timeout: 10 * 60 * 1000 });
  if (r.status !== 0 || !existsSync(join(root, INDEX))) {
    throw new Error(`ensure-learn-discover-index: ${DERIVER} exited ${r.status}\n${r.stdout || ''}${r.stderr || ''}`);
  }
  log((r.stdout || '').trim().split('\n').pop());
  return { derived: true, why };
}

// vitest globalSetup: the default export runs once before any test file loads.
export default function setup() {
  ensureDiscoverIndex();
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  if (process.argv.includes('--why')) {
    console.log(whyDerive() || 'current');
  } else {
    try {
      const r = ensureDiscoverIndex();
      if (!r.derived) console.log('learn-discover-index: current.');
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
  }
}
