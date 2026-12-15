# DR-1874: A test pins that new Living Lessons ride their own built file

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** build
**Area:** `app/vite.config.js` (`manualChunks`), `app/src/__tests__/new-living-lessons-ride-their-own-file.test.js`
**Sent in by:** Darrell, 2026-12-15: how many lessons to expect from the backlog, and do not waste the chance to fix this; the requirements are known.
**Pairs with:** DR-0595, DR-1462, DR-1873, DR-0107

## Context

Darrell asked how many lessons to expect from the backlog. The answer was already on GitHub and had not been read: lessons were being written, and their PRs were not merging.

## What was measured

Read through the REST API on 2026-12-15:

- 30 lesson PRs were opened since 2026-12-09. 9 merged. **21 are open**, every one with auto-merge on.
- Of the 21: 2 are green but conflict with main, 4 are red, and the rest are queued or have not started.
- PR #3084 failed because `dist/assets/living-lessons-*.js` measured 24.02 MiB, over the asset-size guard's 24 MiB (DR-0595). The class file and every per-file lesson (DR-1462) shared one chunk, so every new Living Lesson made it larger and failed the same way.
- Main made the split first, in PR #3089 (DR-1837), while this branch was being written. This branch's own split was the same change and gave way to main's in the merge.
- Built on this branch with the split: `living-lessons` 20.07 MiB, `living-lessons-files` 3.91 MiB. `asset-size-guard` passes.
- `learn-courses` is 20.45 MiB. It is not over the limit and is not changed here.

## Impact

A new Living Lesson's PR can pass the build again. The per-file chunk has about 20 MiB of room; at the present 77 files in 3.91 MiB that is room for about 390 more lessons. Load order is unchanged: every static chunk is still preloaded.

## Decision

1. The split is DR-1837's and is not changed here.
2. This record adds the test that pins it: the per-file lessons and the class file are different chunks.

## Verification

`npm run build` then `node scripts/asset-size-guard.mjs`: PASS, sizes above. The new test and the 17 files that read `vite.config.js` pass (238 tests). Not yet proven: the 21 open PRs still need main merged into them, which this session cannot push to their branches.

re-review: 2026-12-17: count the 21 PRs that merged; measure `learn-courses` and split it before it reaches 23 MiB.
