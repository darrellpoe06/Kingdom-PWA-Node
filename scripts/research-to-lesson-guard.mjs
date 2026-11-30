#!/usr/bin/env node
// =============================================================================
// research-to-lesson-guard — every research artifact ends somewhere (DR-1708)
// =============================================================================
// Darrell, 2026-11-30: "Our research lanes should always produce a lesson if and
// when checked... do we?!!!!!!" The rule lives in
// app/src/lib/research-to-lesson.js and is proven to catch in
// app/src/__tests__/research-to-lesson-guard.test.js. This guard reads the real
// listings, the ledger and the live Learn catalog, and fails the build on:
//   - a research artifact (a sources/ directory, or a research / leads /
//     inventory note) with no row in the ledger;
//   - a lesson row whose id does not resolve in the catalog;
//   - a hold past its re-review date (or with no reason, or no date).
//
// RUN WITH `npx vite-node`, NOT `node` (app/package.json's verify:gates): the
// live catalog imports JSON, and plain node refuses it with
// ERR_IMPORT_ATTRIBUTE_MISSING. one-teaching-one-lesson-guard is the precedent.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEDGER_PATH, NOTES_DIR, SOURCES_DIR, ledgerFaults, ledgerCounts } from '../app/src/lib/research-to-lesson.js';
import { buildCatalogCourseDescriptors } from '../app/src/lib/learn-catalog.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const at = (p) => join(ROOT, p);

const sourceDirs = readdirSync(at(SOURCES_DIR)).filter((d) => statSync(at(`${SOURCES_DIR}/${d}`)).isDirectory());
const notes = readdirSync(at(NOTES_DIR)).filter((n) => statSync(at(`${NOTES_DIR}/${n}`)).isFile());
const ledger = JSON.parse(readFileSync(at(LEDGER_PATH), 'utf-8'));

const catalogIds = new Set();
for (const c of buildCatalogCourseDescriptors()) for (const row of c.schedule || []) if (row && row.id) catalogIds.add(row.id);

const today = new Date().toISOString().slice(0, 10);
const faults = ledgerFaults({ ledger, sourceDirs, notes, catalogIds, today });
const n = ledgerCounts(ledger);

if (faults.length) {
  console.error(`✗ research-to-lesson-guard: ${faults.length} fault(s) in ${LEDGER_PATH}:\n`);
  for (const f of faults) console.error(`  - ${f}`);
  console.error('\nEvery lesson-bound research artifact ends as a lesson (ids in the catalog), a hold (reason + re-review date), or not-a-lesson (reason).');
  process.exit(1);
}

console.log(
  `research-to-lesson-guard: OK — ${n.rows} artifacts (${n.sources} sources/, ${n.notes} notes); ` +
    `${n.lessonBound} lesson-bound: ${n.lesson} lesson, ${n.hold} hold, ${n.notALesson} not-a-lesson; ` +
    `${n.notLessonBound} not lesson-bound; builder queue ${n.queuedBuilt} of ${n.queued} built; checked against ${catalogIds.size} catalog lessons on ${today}.`
);
