#!/usr/bin/env node
// =============================================================================
// ensure-learn-discover-index — the Learn search index is built, never committed
// (DR-1813)
// =============================================================================
// MEASURED 2026-12-08: the index was one committed 2.8 MB line that every lesson
// PR regenerated, so EVERY pair of open lesson PRs conflicted on it (55 of 55
// pairs among eleven open lessons). Each landing knocked every other lesson out,
// each re-merge restarted a 117 runner-minute CI run, and the runner pool sat
// full all morning. A file derived from the lessons cannot conflict if it is
// not in git: this writes it where the app imports it, when it is missing or
// older than the lessons, before a build, a dev server or a test run.
//
//   node scripts/ensure-learn-discover-index.mjs           # build if missing/stale
//   node scripts/ensure-learn-discover-index.mjs --force   # always build
//
// Budget: the deriver takes about 25 s; it is stopped at 5 minutes, and a
// failure exits non-zero with the deriver's own words (a build then stops and
// the site keeps serving its last build; it never ships without a search index).
// =============================================================================
import { existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const INDEX = 'app/src/lib/learn-discover-index.json';
export const DERIVER = 'scripts/derive-learn-discover-index.mjs';
export const BUDGET_MS = 5 * 60 * 1000;

/** Newest modification time under a folder, skipping tests and the index itself. */
export function newestSource(root = ROOT) {
  let newest = statSync(join(root, DERIVER)).mtimeMs;
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '__tests__' || e.name === 'node_modules') continue;
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (p !== join(root, INDEX)) newest = Math.max(newest, statSync(p).mtimeMs);
    }
  };
  walk(join(root, 'app/src'));
  return newest;
}

/** Why the index must be built, or '' when it is current. */
export function whyBuild(root = ROOT, { force = false } = {}) {
  if (force) return 'asked to';
  const out = join(root, INDEX);
  if (!existsSync(out)) return 'it is not there';
  if (statSync(out).mtimeMs < newestSource(root)) return 'a lesson or the deriver is newer than it';
  return '';
}

/** Build it when needed. Returns { built, why }; throws with the deriver's words on failure. */
export function ensureIndex(root = ROOT, { force = false, log = console.log } = {}) {
  const why = whyBuild(root, { force });
  if (!why) return { built: false, why: 'current' };
  const viteNode = join(root, 'app/node_modules/.bin/vite-node');
  if (!existsSync(viteNode)) throw new Error(`the Learn search index needs building (${why}) and app/node_modules is missing: run npm ci in app/`);
  const t0 = Date.now();
  const r = spawnSync(viteNode, [join('..', DERIVER)], { cwd: join(root, 'app'), encoding: 'utf8', timeout: BUDGET_MS });
  if (r.error && r.error.code === 'ETIMEDOUT') throw new Error(`the Learn search index deriver passed its ${BUDGET_MS / 60000} minute budget`);
  if (r.status !== 0)
    throw new Error(`the Learn search index could not be built (exit ${r.status}):\n${(r.stdout || '').slice(-600)}${(r.stderr || '').slice(-1200)}`);
  log(`learn-discover-index: built in ${Math.round((Date.now() - t0) / 1000)} s because ${why}.`);
  return { built: true, why };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const r = ensureIndex(ROOT, { force: process.argv.includes('--force') });
    if (!r.built) console.log('learn-discover-index: current.');
  } catch (e) {
    console.error(`ensure-learn-discover-index: FAIL — ${e.message}`);
    process.exit(1);
  }
}
