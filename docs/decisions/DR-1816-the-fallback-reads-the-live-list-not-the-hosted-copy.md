# DR-1816: The fallback reads the live list, not the hosted copy

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (corrects the clock DR-1814 started; same brakes, one more kill-switch condition)
**Type:** correction + lane
**Area:** the scheduled task DR-1814 created (hourly, bound to the coordinating session); no app code
**Sent in by:** Nobody. Found on the fallback's first tick, while closing the two rows started by hand.
**Pairs with:** DR-1814 (corrected here), DR-1270 (the connector is a different database), DR-1250, DR-0610, DR-0076, DR-0108

## Context

DR-1814 measured the waiting lessons through the session's Supabase tool and built an hourly fallback on
that read. DR-1270 had already recorded, six weeks earlier, that this tool reaches the hosted project,
which is a copy, and that the app and the house builder read the house database on the NAS. DR-1814 did
not read DR-1270. Its numbers are wrong, and its fallback picked rows from the copy.

## What was measured

- First tick, 11:50 AM Central. Of the two rows started by hand, one child session built nothing: the
  row it was given had been a live lesson since October (`wi-the-way-was-45-minutes-long`, DR-1205).
  The other shipped L376 (PR #3059, DR-1815); its record shows the search that found no earlier lesson.
- The copy's 91 waiting rows swept against `docs/decisions/` on main: 25 are named in the record of a
  lesson that already shipped. The copy holds 119 rows in all and received its last one on 2026-12-04.
- The live list (the house's own census, issue 2378, read 11:09 AM Central): **119 waiting**, the oldest
  from 2026-11-12, every one build-failed: 64 at the model's limit, 25 refused by a gate, 13 on a
  sign-in refresh, 6 crashed, 11 other. None of DR-1814's oldest rows is on it.
- 55 of those 119 live rows are also in the copy with their words. The other 64 exist only on the NAS.
- The Research page strip (DR-1814) reads the app's own database, so what it shows was never the copy.

## Impact

- DR-1814's finding stands: the house builder has no working writer and rows wait. Its figures (93
  waiting, oldest 2026-09-29, nothing built since 2026-12-04) are the copy's and are withdrawn.
- The cost was one child session that built nothing; its own one-teaching-one-lesson search caught it.
- The fallback can reach 55 of the 119 today. The 64 newest need the house: a writer there, or a road
  that carries their words out. `re-review: 2026-12-10` with DR-1814's house-writer item.
- A lesson the fallback ships is marked on the copy only. The live row keeps reading as waiting until
  the house's tag workflow can reach the NAS; the bell names such rows (DR-1250). Same date.

## Decision

1. The fallback was stopped at 12:09 PM Central and restarted at 12:11 PM with a corrected instruction.
2. The live list comes only from the census on issue 2378. A census older than 3 hours, or one that says
   the read failed, means the list is unknown and nothing is handed off.
3. Before any claim, each row is asked of the ledger on `origin/main`, full id and short form. A row any
   record names (other than DR-1270, DR-1814 and this one) is skipped and reported, never built.
4. The copy is used for one thing: the words of a row the live list names. It is never counted from.
5. New kill-switch condition: a child that reports its lesson already existed disables the task.
6. Before measuring anything through the Supabase tool, read DR-1270. The tool is not the app's database.

## Verification

- The sweep: `git grep` of every uuid in `docs/decisions` and `app/src/lib` on main against the copy's
  waiting ids; 25 matches, each opened to the lesson record that names it (DR-0684 through DR-1380).
- The live list: run 48113849755 of `inbox-lessons-waiting.yml`, its line on issue 2378, 119 ids
  extracted; `d5480d79`, `dbc12b70` and the DR-1250 rows are absent from it.
- `node scripts/lesson-row-shipped-sweep.mjs` on the two hand-started rows: both named in the ledger.
- The task after the change: enabled, next run 12:50 PM Central; 11 lesson pull requests open, so idle.
- Not verified: why the copy kept receiving rows until 2026-12-04, and which road stopped.
