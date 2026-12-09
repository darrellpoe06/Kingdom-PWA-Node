# DR-1830: A new Sovereign A.I. week is its own file

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- tooling and gates; no lesson content, no money, no schema; no week moved
**Type:** ways
**Area:** `app/src/lib/sovereign-ai-per-file.js`, `app/src/lib/sovereign-ai-lessons/`, `app/src/lib/sovereign-ai-class.js` (the join), `scripts/lib/{living-lesson-files,sov-lesson-file}.mjs`, `scripts/{lesson-dates-core,derive-lesson-dates,course-band-baseline-write,ci-legs}.mjs`, `scripts/file-budgets.json`, `docs/templates/builder-brief.md`
**Pairs with:** DR-1468 (one file per Living Lesson), DR-1770 (the discover index is regenerated, never merged), DR-0644 (keep PRs current), DR-0687, DR-0692, DR-0076 §2-4, DR-0236

## Context

Darrell, 2026-12-08: *"Alarm for me to do what you should build now?!"* Every
Sovereign A.I. week was spliced into one array and edited five shared lines
besides, so two weeks open at once always met, and each landing waited on a
hand merge. Living Lessons fixed the same queue with one file per lesson
(DR-1468); this course never got it.

## What was measured

| what | measured |
| --- | --- |
| merging sov112 (#3045) into sov113 (#3050), `git merge --no-commit` | 7 files in conflict: the class file, its file budget, lesson-dates.json, the course-band baseline and its pin, the hold list, the discover index |
| two per-file weeks (sov900-a, sov901-b) on two branches, each with its file, a test, an INDEX row, a ledger line and the regenerated index | 1 file in conflict (the discover index); `resolve-ledger-conflicts.mjs` regenerated it (1,094 lessons), zero markers, guards green, no hand step |
| this branch merged with each open week PR (#3045, #3050, #3051, #3052, #3055, #3061) | 0 conflicts each |
| a week planted as `sovereign-ai-lessons/sov112-*.js`, nothing else edited | 38 targeted files, 1,621 tests green; file budget, band baseline `--check`, discover index `--check`, unchecked-claims and testimony guards all clean |
| the same week as sov113 with `HELD = [112]`, 112 missing | the class test green; the strict 1..N gates (sov52, sov60) red, as designed |
| 112 then present beside it | all three green, nothing edited: the hold discharged itself (samples never committed) |

## Impact

A new week is one new file. It edits no shared line: not the class file, its
budget (a 600-line directory ceiling instead), lesson-dates.json (its ADDED
rides on the week), the course-band totals (a per-file week is held to all four
bands at zero tolerance in its own test), or the hold list (a hold in its own
file discharges itself). Two weeks open at once now merge without a hand.

## Decision

1. **New weeks are files** under `app/src/lib/sovereign-ai-lessons/<id>.js`
   (ORDER, ADDED, optional HELD, the default export), checked at import and
   placed among the class file's weeks by number; a week number held twice is
   refused. No existing week moves.
2. **The class file takes no week above 118**, the highest reserved
   (`reserve/sov118`) when this road opened. Builders end a fill script with
   `writeSovLessonFile()` (`scripts/lib/sov-lesson-file.mjs`) in place of the
   splice; `docs/templates/builder-brief.md` says so.
3. **Every reader sees the directory:** the plain-node preload, `libLessonFiles()`
   (unchecked-claims, testimony, the parable and session-name sweeps), the
   quotation-store sweep, the day deriver, the band writer, the CI lesson-only
   classifier.

## Verification

`sovereign-ai-per-file.test.js` (17 cases: the contract, each break refused by
name, placement, the class-file ceiling, plain node, the lister, the six shared
places, the writer round-trip), plus lesson-dates, course-band-coverage,
sovereign-ai-class and every-store-of-his-words. Lint, `verify:gates`. The
discover index still conflicts as one line until #3063; the resolver already
regenerates it. `re-review: 2026-12-22` -- read the first real per-file week's
merge with its siblings.
