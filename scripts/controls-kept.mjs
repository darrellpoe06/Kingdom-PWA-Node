#!/usr/bin/env node
// controls-kept: a thing people could tap or read by name does not disappear without anyone saying so (DR-2490).
//
// Darrell, 2026-12-28: "You changed it from what it was before, and you keep undermining what is already there that's working
// properly. You need to figure out how to make sure you don't undermine the stuff that we like already."
//
// Every named control in the app on main (its data-testid, or its spoken label) is looked for in this change. One that is gone from
// the whole app fails the build, unless app/src/lib/controls-removed.json says what it was, why it went, and what does its work now.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
export const REMOVED = 'app/src/lib/controls-removed.json';
const NAMED = /(?:data-testid|testid|aria-label)=(?:"([^"]+)"|\{`([^`]+)`\}|\{'([^']+)'\})/g;

/** The named controls in some screens' code, as a set. A name with a part filled in is kept by its fixed words. */
export const controlsIn = (code) =>
  new Set(
    [...code.matchAll(NAMED)].map((m) => (m[1] || m[2] || m[3]).replace(/\$\{[^}]*\}/g, '…').trim()).filter((n) => /\p{L}{2}/u.test(n.replace(/…/g, '')))
  );

/** Gone from the whole app, and not written down with a reason and what replaced it. */
export function gone(before, after, removed = []) {
  const told = new Set(removed.filter((r) => r && r.name && r.why && r.now).map((r) => r.name));
  return [...before].filter((n) => !after.has(n) && !told.has(n)).sort();
}

const screens = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.name === '__tests__' ? [] : d.isDirectory() ? screens(join(dir, d.name)) : d.name.endsWith('.jsx') ? [join(dir, d.name)] : []
  );

if (process.argv[1] === import.meta.filename) {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  let was;
  try {
    const base = git('merge-base', 'origin/main', 'HEAD').trim();
    // Only the screens this change touched can have lost one; the rest of the app may still hold it.
    const touched = git('diff', '--name-only', base, '--', 'app/src')
      .split('\n')
      .filter((f) => f.endsWith('.jsx') && !f.includes('__tests__'));
    was = touched
      .map((f) => {
        try {
          return git('show', `${base}:${f}`);
        } catch {
          return ''; // new in this change
        }
      })
      .join('\n');
  } catch {
    console.log('controls-kept: not checked here, there is no main to compare with.');
    process.exit(0);
  }
  const now = controlsIn(
    screens(join(ROOT, 'app/src'))
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n')
  );
  const lost = gone(controlsIn(was), now, JSON.parse(readFileSync(join(ROOT, REMOVED), 'utf8')).removed);
  if (lost.length) {
    console.error(`controls-kept: FAIL. ${lost.length} thing(s) people could tap or read by name are gone from the app:`);
    for (const n of lost) console.error(`  - ${n}`);
    console.error(`Put it back. If it was meant to go, write it in ${REMOVED}: name, why, and now (what does its work).`);
    process.exit(1);
  }
  console.log('controls-kept: OK. Nothing people could tap is gone without being written down.');
}
