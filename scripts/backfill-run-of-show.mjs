#!/usr/bin/env node
// =============================================================================
// backfill-run-of-show — give a NAS-built Living Lesson its facilitator run of
// show, read from the lesson itself (DR-1979)
// =============================================================================
// Usage, from the repo root:
//   node scripts/backfill-run-of-show.mjs            every per-file lesson the NAS
//                                                    builder wrote that has none
//   node scripts/backfill-run-of-show.mjs <file...>  only those lesson files
//   --check                                          write nothing; exit 1 if any
//                                                    builder lesson still has none
//
// Only files whose header says "Built on the NAS by the lesson builder" are
// touched, and only when facilitator.howToRun is absent: a run of show a
// person or a train wrote is never replaced. The hour is laid out by
// scripts/lib/run-of-show.mjs from the lesson's own anchor and movements.
// =============================================================================
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runOfShow, movementTitlesFromLesson, insertHowToRun, BUILDER_MARK } from './lib/run-of-show.mjs';

const DIR = 'app/src/lib/living-lessons';
async function lessonOf(file) {
  const mod = await import(`${pathToFileURL(resolve(file)).href}?t=${Date.now()}`);
  return mod.default;
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const named = args.filter((a) => !a.startsWith('--'));
  const files = named.length
    ? named
    : readdirSync(DIR)
        .filter((f) => /^ll\d+-.*\.js$/.test(f))
        .map((f) => join(DIR, f));
  const missing = [];
  let wrote = 0;
  for (const file of files) {
    const src = readFileSync(file, 'utf8');
    if (!src.slice(0, 600).includes(BUILDER_MARK)) continue;
    const L = await lessonOf(file);
    if (L?.facilitator?.howToRun) continue;
    const text = runOfShow({ anchorRef: L?.anchor?.ref, movementTitles: movementTitlesFromLesson(L?.lesson) });
    if (check) {
      missing.push(file);
      continue;
    }
    const out = insertHowToRun(src, text);
    if (!out) {
      console.error(`backfill-run-of-show: no facilitator object to place it in: ${file}`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(file, out);
    wrote += 1;
    console.log(`${file}: ${text}`);
  }
  if (check) {
    if (missing.length) {
      console.error(`backfill-run-of-show --check: ${missing.length} builder lesson(s) have no run of show:\n  ${missing.join('\n  ')}`);
      process.exitCode = 1;
    } else console.log('backfill-run-of-show --check: every builder lesson has its run of show.');
    return;
  }
  console.log(`backfill-run-of-show: ${wrote} lesson(s) given a run of show.`);
}

if (process.argv[1] && process.argv[1].endsWith('backfill-run-of-show.mjs')) await main();
