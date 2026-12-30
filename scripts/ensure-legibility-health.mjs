#!/usr/bin/env node
// ensure-legibility-health: the page-by-page contrast report is made where it is used, never committed (DR-2495).
//
// Every change to a screen's colors rewrote app/src/lib/legibility-health.json, so any two pieces of work met in it. MEASURED
// 2026-12-28: a release with every check green could not merge for this one file, and waited for a whole second round. The Discover
// index had the same trouble and the same answer (DR-1889). Runs before dev, build and every test run; writes only what changed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildHealth, scanLegibility } from './legibility-guard.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const HEALTH = 'app/src/lib/legibility-health.json';

/** Written if it is missing or says something else. True when it was written. */
export function ensureLegibilityHealth(root = ROOT, build = () => buildHealth(scanLegibility())) {
  const at = join(root, HEALTH);
  const fresh = JSON.stringify(build(), null, 2) + '\n';
  if (existsSync(at) && readFileSync(at, 'utf8') === fresh) return false;
  writeFileSync(at, fresh);
  return true;
}

// vitest globalSetup: the default export runs once before any test file loads.
export default function setup() {
  ensureLegibilityHealth();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1])
  console.log(ensureLegibilityHealth() ? 'legibility-health: made.' : 'legibility-health: current.');
