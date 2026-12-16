# DR-1979 — A builder lesson carries its run of show

**Status:** accepted · **Date:** 2026-12-16 · **Tier:** A (a missing component supplied from the lesson's own content; the ratchet is tightened, not loosened) · **re-review:** 2027-01-16

## Context

The library ratchet (DR-1266) lets the waiting count only fall. A lesson waits when it lacks a version or a component, and one component is the facilitator's run of show, `facilitator.howToRun`. The NAS home builder (DR-0669) writes talking points but never wrote a run of show, so every lesson it landed counted as waiting. Main absorbed fourteen of them until it stood at exactly the frozen 376. After that, every open builder PR read 377 and failed shard 4, even with nothing else wrong.

## What was measured

| | |
| --- | --- |
| main 58a1bf0bf13, census | lessons 997 · whole 621 · waiting **376** (baseline 376) |
| #3183 L415, #3184 L416, #3186 L418 after main was merged in | waiting **377**, `the-library-is-filled-perpetually` failed |
| lessons waiting for `howToRun` and nothing else | **109**: the 14 builder lessons (ll408–ll410, ll413, ll414, ll417, ll419–ll423, ll427, ll434, ll436) and 95 older ones |
| this tree, after the backfill | whole **635** (+14) · waiting **362** (−14), nothing else moved |

## Impact

The builder's lessons stop counting as unfinished, and the build stops failing on a part the builder was never told to write. Facilitators get an hour laid out for every builder lesson: the anchor verses read aloud, the movements in the lesson's own order, then the talking points and the quiz. Nothing new is taught. Every word of the run of show comes from the lesson itself.

## The decision

1. **The builder writes it.** `run_of_show(obj)` in `infra/nas-lesson-builder/lesson_builder.py` adds `facilitator.howToRun` to every lesson module it commits.
2. **The landed ones get theirs.** `scripts/backfill-run-of-show.mjs` lays out the same hour through `scripts/lib/run-of-show.mjs`. It reads only files whose header says *Built on the NAS by the lesson builder*, and it never replaces a run of show that already exists. `--check` reports any builder lesson that still has none.
3. **The ratchet is re-frozen by hand** to the measured counts, with the chain note in `app/src/lib/library-census-baseline.json`.
4. **Builder PRs already open** get their run of show when main is merged in. The intake session runs the backfill on each one.
5. **The 95 older lessons stay as they are.** They are not the builder's, and laying out their hours is its own piece of work. Re-review date: 2027-01-16.

## Proven to catch

- `app/src/__tests__/a-builder-lesson-has-its-run-of-show.test.js`:
  - With ll436 restored to main's version, the test fails and names that file. `--check` names the same file and exits 1.
  - The Python and JS layouts pin one shared expected hour (`RUN_OF_SHOW_EXPECTED` in `test_lesson_builder.py`), so the two cannot drift apart unseen.
- `infra/nas-lesson-builder` tests: 348 passed, including the module carrying its `howToRun`.
- The ratchet: 7 of 7 tests pass against the new freeze.
