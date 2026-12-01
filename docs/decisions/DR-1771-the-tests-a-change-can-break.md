# DR-1771: the tests a change can break, including the ones no module graph sees

**Date:** 2026-12-01
**Status:** Accepted
**Type:** orchestration
**Tier:** A — a new developer tool and its tests; no gate changes, nothing in CI changes
**Area:** `scripts/tests-touching.mjs`, `app/src/__tests__/the-tests-a-change-can-break.test.js`, `app/package.json`
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19
**Pairs with:** DR-1758 (verify must predict CI), DR-0076 §1, DR-0075 (friction becomes a fix), DR-1308

## Context

Three times on 2026-12-01 I pushed and CI found a test I could have run here: the
DR-1748 UI flip, a lesson's claim about `lesson_writer.py` (sov91), and a record
missing a heading (decision-chain). Each time I ran `verify:gates` plus a few
by hand, reasoning the full suite "is slow" — a cost I never measured.

## What was measured

**The full local suite: 80 minutes, 2189 files, 41,401 tests, exit 0.** The
reflex was right about the cost, wrong about the remedy: "run everything before
every push" is not a rule anyone keeps; the gap is SELECTION.

`vitest --changed <ref>` selects what the MODULE GRAPH links. It cannot see this
repo's other large class — a test reading a source file as DATA: sov91
`readFileSync`s `'infra/nas-lesson-builder/lesson_writer.py'` as a string, and
`decision-chain` reads the records through
`join(__dirname,'..','..','..','docs','decisions')`, so that folder never appears
as one string. Those are the "is every claim still true of the records" tests, so
the blind spot sits where a quiet break costs most — and both of the night's
data-shaped failures were in it.

## Impact

`npm run tests:touching` names the tests a change can break; `verify:touching`
runs lint, the gates and exactly those. No gate and nothing in CI changes.
MEASURED per shape, of 2189: a library file **3**, `lesson_writer.py` **3**, a
new record **55** (its readers), `ChurchLearn.jsx` **114**; this wide branch's 71
files select 516 — the freak case, not the daily one.

## Decision

1. **Select by TEXT, three ways:** a changed file's full path, its basename, and
   named COLLECTION folders by their last two segments joined by any non-word run.
2. **GENERIC basenames are refused** (`package.json`, `INDEX.md`): one tells you nothing.
3. **COLLECTIONS is a named list, not every ancestor** — every ancestor selected
   647 files, a selector nobody would run. **It only prints:** it runs nothing,
   writes nothing, is not a gate.

## Verification

- 8 cases pinned on the REAL repository, not fixtures: one that passes on a
  fixture and misses the live tree is the false green this night was about. All
  three live shapes caught; empty `COLLECTIONS` and the records' readers vanish.
- The worst case is bounded, measured: this branch's 516 files ran in **37
  minutes, 8612 tests, all passing** — it HALVES the 80-minute suite, no more, so
  the win is in the per-shape numbers, not on a branch this wide.
- Honest limit: text matching, so a path assembled from parts no segment rule
  covers is missed, and runtime behaviour is invisible — a floor under the
  hand-picked subset, never the suite. `re-review: 2026-12-15`.
