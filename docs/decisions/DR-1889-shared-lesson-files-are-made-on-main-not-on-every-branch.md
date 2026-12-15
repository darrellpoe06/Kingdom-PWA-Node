# DR-1889: Shared lesson files are made on main, not on every branch

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** process
**Area:** `scripts/ensure-learn-discover-index.mjs`, `app/src/lib/learn-presentation/integrity.js`, `.github/workflows/learn-baseline-catch-up.yml`, `scripts/resolve-ledger-conflicts.mjs`, `app/package.json`, `app/vitest.config.js`, `.github/workflows/ci.yml`
**Sent in by:** Darrell, 2026-12-15: build the lasting fix so shared files derive on main. Earlier the same day: our processes work together without assistance.
**Pairs with:** DR-1877, DR-1886, DR-1830, DR-1825, DR-1770, DR-1468, DR-0248, DR-0076

## Context

One lesson is one file on one branch (DR-1468, DR-1830). Two generated files still rode every lesson branch: the Discover search index and the Learn integrity baseline. Each lesson branch committed its own copy of both, so lessons that never touch each other's words still met in those two files.

## What was measured

2026-12-15, trial merges with `git merge-tree` over the 17 open single-lesson pull requests against main at `2e26c7c39`:

- 15 of 17 merge cleanly with main on their own.
- Landed one after another, only 3 of the 15 land clean. The rest collide in `learn-integrity-baseline.json` (7), `learn-discover-index.json` (6) and `docs/decisions/INDEX.md` (2).
- The usage ledger and `lesson-dates.json` did not collide (DR-1602, DR-1886 hold).
- Main moved 17 times between 11:20 PM and 6:23 AM Central. A CI round takes 1.5 to 2 hours. Each collision costs a round.

Two causes, read in the code:

1. The index lists catalog order per course; a new lesson adds a line at the end of its course block, so two lessons of one course add at the same place.
2. `compareSnapshots` failed a lesson whose absolute position changed. A lesson written into the middle of a course pushes every later lesson down one place, so each new lesson's branch ran a whole re-measure, and two whole re-measures always meet.

## Impact

Lessons that were finished and green waited hours on files no writer wrote. The carried train (DR-1877, #3120) restarted CI each time a sibling landed. The baseline also lost meaning: a whole re-measure on every branch re-hashes every lesson, so an unintended edit could ride in unseen.

## Decision

1. **The Discover index is not committed.** `scripts/ensure-learn-discover-index.mjs` makes it from the lessons when it is missing or older than a lesson source: before `npm run dev`, before `npm run build`, at the start of a test run, and in the CI guards leg. It is in `.gitignore`. A branch cut earlier that still carries it is resolved by dropping its copy.
2. **The baseline compares order, not place.** A lesson is moved when its department changes or the baselined lesson before it in its course changes. A new lesson moves nobody.
3. **A re-measure writes only what its mode owns.** `LEARN_BASELINE_WRITE=1` updates the title and hashes of lessons already in the baseline, and nothing else. `=new` takes new lessons in and refuses while any baselined lesson differs. `=all` is a whole re-measure, by hand.
4. **One writer on main.** `learn-baseline-catch-up.yml` runs `=new` once a day and opens a pull request through the lane. Budget: a 15-minute job, one pull request. Lock: its concurrency group. It never pushes to main.
5. A new lesson's branch re-measures nothing. The builder brief says so.

Not done here: `docs/decisions/INDEX.md` rows still collide (2 of 15); that file is already resolved by `resolve-ledger-conflicts.mjs`. re-review: 2026-12-22, count collisions among lessons landed after this.

## Verification

- `the-discover-index-is-made-not-committed.test.js`: a missing index is made; a current one is left; a newer lesson makes it stale; a failing deriver stops the run; the four wirings are pinned.
- `the-discover-index-resolves-itself.test.js`: a real git merge of an older branch that still carries the index resolves, with the file untracked.
- `a-new-lesson-needs-no-re-measure.test.js`: an inserted lesson moves nobody; a swap, a department change, a removal and an edit still fail; two edits change different lines; `=new` refuses over an unseen edit.
- On the real catalog: `=1` wrote no change; `=new` added the one lesson main had not taken in (31 lines).
- Clean state, index file deleted: lint passes, the ensure step derives 1,118 lessons, `npm run build` passes.
- Not yet proven: a deploy on main after merge (DR-0107), and the first scheduled run of the writer.
