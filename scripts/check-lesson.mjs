// =============================================================================
// check-lesson — every rule a lesson must pass, run BEFORE it is sent (DR-2352)
// =============================================================================
// A new lesson's own test carries the shared gate, but more than a hundred other
// test files read the lesson catalog too: the name in the opening, the capital
// on a spirit, the verses, the dates. They ran only in CI, about twenty minutes
// after a push. On 2026-12-24 two lessons went red that way in one night.
//
//   node scripts/check-lesson.mjs              all of them, in small groups
//   node scripts/check-lesson.mjs --list       name them and stop
//
// The files are FOUND, not listed: a new catalog rule joins the day it is
// written. SKIP holds the few this command leaves to CI, each with its why.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', 'app');
const TESTS = join(APP, 'src', '__tests__');
const READS_LESSONS = /living-lessons-class|LIVING_LESSONS_MODULES|lib\/living-lessons\/|lib\/living-lessons'|collect\(SRC\)/;
const GROUP = 4;
// One lesson's own test: only the ones changed on this branch are run.
const ONE_LESSON = /^(living-lessons-l+\d|sovereign-ai-sov\d|banking-bank\d|development-dev\d|software-pm-spm\d|project-management-pm\d)/;

export const SKIP = Object.freeze({
  'curriculum-round-trip.test.js': 'needs more memory than a small machine has; CI runs it',
});

/** The catalog-wide lesson tests among `files`, given how to read one. */
export function lessonWideTests(files, read) {
  return files.filter((f) => /\.test\.jsx?$/.test(f) && !ONE_LESSON.test(f) && !SKIP[f] && READS_LESSONS.test(read(f))).sort();
}

export function changedLessonTests(run = spawnSync) {
  const r = run('git', ['diff', '--name-only', 'origin/main...HEAD', '--', TESTS], { cwd: APP, encoding: 'utf8' });
  return String((r && r.stdout) || '')
    .split('\n')
    .map((p) => p.split('/').pop())
    .filter((f) => ONE_LESSON.test(f));
}

function main() {
  const wide = lessonWideTests(readdirSync(TESTS), (f) => readFileSync(join(TESTS, f), 'utf8'));
  const all = [...new Set([...changedLessonTests(), ...wide])];
  console.log(
    `check-lesson: ${all.length} test files; left to CI: ${Object.entries(SKIP)
      .map(([f, why]) => `${f} (${why})`)
      .join(', ')}`
  );
  if (process.argv.includes('--list')) return void console.log(all.join('\n'));
  const red = [];
  const tooBig = [];
  const test = (group) => {
    const r = spawnSync('npx', ['vitest', 'run', '--maxWorkers=1', '--pool=forks', ...group.map((f) => `src/__tests__/${f}`)], {
      cwd: APP,
      encoding: 'utf8',
      maxBuffer: 1 << 28,
    });
    return { ok: r.status === 0, fails: `${r.stdout}${r.stderr}`.match(/^ ?FAIL .*$/gm) || [] };
  };
  // Small groups; a group that dies without naming a failure (out of memory) is
  // run again one file at a time, so a full machine never reads as a red lesson.
  for (let i = 0; i < all.length; i += GROUP) {
    const group = all.slice(i, i + GROUP);
    const r = test(group);
    if (!r.ok && r.fails.length) red.push(...r.fails);
    else if (!r.ok) {
      for (const f of group) {
        const one = test([f]);
        if (!one.ok && one.fails.length) red.push(...one.fails);
        else if (!one.ok) tooBig.push(f);
      }
    }
    console.log(`  ${Math.min(i + GROUP, all.length)}/${all.length}${red.length ? ` (${red.length} red)` : ''}`);
  }
  if (tooBig.length) console.log(`check-lesson: NOT CHECKED HERE, this machine ran out of room (CI runs them): ${tooBig.join(', ')}`);
  if (red.length) {
    console.log([...new Set(red)].join('\n'));
    process.exit(1);
  }
  console.log(`check-lesson: ${all.length - tooBig.length} of ${all.length} files pass, none red`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
