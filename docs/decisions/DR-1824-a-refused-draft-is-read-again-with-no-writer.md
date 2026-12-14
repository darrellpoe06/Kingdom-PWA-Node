# DR-1824: A refused draft is read again, with no writer

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (a loop inside the NAS builder: budget, lock and stop-paths built in and proven; rides the builder's own arming)
**Type:** builder repair pass
**Area:** `infra/nas-lesson-builder/lesson_builder.py`, its tests
**Sent in by:** Darrell, 2026-12-08: build the repair pass for the 26 gate-refused rows.
**Pairs with:** DR-1696 (the retry repairs the closest draft), DR-1710 (the editor, the requeue door), DR-1672, DR-1806, DR-1759, DR-1819, DR-0248, DR-0076

## Context

DR-1696 keeps each refused draft and repairs the closest one. DR-1710 added the editor: a misquoted
verse becomes the verse word for word, and our voice says Yahweh. Both run only inside a build, and a
build starts by calling a writer. A row past its attempt ceiling is never offered again, and a row
whose writer is at a vendor's limit never reaches the editor at all.

## What was measured

- House census, 2:29 PM Central 2026-12-08: 120 rows waiting; 26 refused by the gates, 15 of them at the
  12-failure ceiling; 64 waiting out a vendor's limit. 93 of the 120 came from the Research road.
- Merged lesson pull requests since 2026-11-13: 52. None came from the NAS builder's branch pattern.
  All were written by cloud sessions. No lesson merged from 2026-12-02 through 2026-12-07.
- At 4:20 PM Central, 11 written lessons were open and unmerged, their checks queued for a runner.
- Not measured: how many of the stored drafts today's editor clears. Only the NAS holds them.

## Impact

A stored draft that today's editor clears becomes a lesson with no writer and no vendor. A draft it
cannot clear costs nothing, and the row says which gates are left.

## Decision

1. **The editor first.** Every build that has a stored draft sends the closest one through the editor
   and every gate before any writer is called. If it passes it ships, tagged
   `build-repaired:house-editor`. If not, the build goes on as before (DR-1696).
2. **The repair pass.** On each sweep the builder reads up to 2 rows (`LESSON_REPAIR_PER_SWEEP`) that
   have been built before, whatever their attempt count or cooldown, with no writer. A row the editor
   cannot clear gets `repair-left:<gates>` and `repair-code:<sha>`. No attempt is spent, no failure is
   written, no stage tag is added.
3. **Once per code.** A row is read again only when the builder's code changes.
4. **Brakes.** Budget: 2 a sweep, once per row per code, inside the child's wall clock. Lock: the row
   lock and claim every build takes. Stop-paths: the builder's kill state, and `LESSON_REPAIR=off`.
5. **Scripture is never edited beyond DR-1710.** The pass adds no new edit; it only runs the editor
   and the gates that already stand. "The living God" in our voice stays Darrell's ruling (PR #3026).

## Verification

- 12 cases, all run 2026-12-08, builder suite 232 green. Proven to catch: with the repair made to
  answer nothing, 3 cases fail; with the per-sweep budget removed, 1 fails.
- Not yet observed live: it runs after merge, when the NAS takes main.
- `re-review: 2026-12-10`: count `repair-left` by gate. That count answers DR-1759's open question
  (whether `not-the-verse` survives the editor) and names the next repair. The census does not yet
  publish these tags; a NAS read or one more receipt field is the follow-up.
