# DR-1819: The builder holds its queue at the vendor limit, and the re-merge wave is two

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** C (the house builder and the re-merge lane; both changes only start LESS work; brakes unchanged)
**Type:** fix + lane
**Area:** `infra/nas-lesson-builder/lesson_builder.py`, `.github/workflows/keep-prs-current.yml`
**Sent in by:** Darrell, 2026-12-08: fix the lesson pipeline on the sovereign side so lessons are created perpetually; fix the runner backlog so lessons stop waiting.
**Pairs with:** DR-1818 (the census names the writers), DR-1816, DR-1710 (the requeue door), DR-1812, DR-1813, DR-0076

## Context

Two places where the pipeline spent its own budget on work that could not succeed.

## What was measured

- The house census, 11:09 AM Central: 119 lessons waiting, 64 of them failed at the vendor writer's weekly
  limit. Each build reason shows one writer answering, the vendor one, with the limit refusal. No house
  writer (the towers, the NAS's own model) returned a draft.
- The builder kept starting builds against that limit, three at a time. Each refusal spent one of a row's
  8 limit retries and doubled its cooldown up to a day. A row can reach its ceiling without a single
  draft ever being written, and then it waits for a hand.
- GitHub's pool, 12:52 PM Central: 20 jobs running, 93 queued. `keep-prs-current.yml` re-pushed up to 6
  conflicting branches per run. Each push restarts a full check run; the first branch to merge moves main
  under the other five, so their runs are thrown away and started again.

## Impact

- Rows burned their tries on a limit no retry could pass, so when the limit lifts or a house writer comes
  up, many are already parked. The hold keeps their tries for a moment a draft can be written.
- The hold does not write a lesson. Lessons are written again when the vendor limit resets, or when a
  tower or the NAS model answers. Which of them answer is unknown until the first census after DR-1818
  merges prints the writers line. `re-review: 2026-12-09`.
- Six restarted check runs at once is about 60 jobs for a 20-job pool. Two is inside it.

## Decision

1. When the newest limit refusal on any waiting row is under a day old and no house writer answers, the
   builder starts no lesson build for an hour after that refusal. After the hour it starts ONE build as a
   probe. A refusal renews the hold; a draft ends it, because the row leaves with no limit tag.
2. A house writer answering ends the hold at once: the house ladder does not need the vendor.
3. A row sent back through the requeue door (DR-1710) no longer counts as a fresh refusal.
4. The builder's status carries `vendor_limit` (`hold`, `probe` or empty). The census does not print it
   yet: the receipt function passes a fixed list of fields and this one is not on it. Adding it is a
   database migration, kept out of this change. `re-review: 2026-12-10`.
5. `keep-prs-current.yml` attempts 2 branches per run, not 6. The dispatch input still accepts a number.
6. Cancelling the six queued lesson runs by hand was refused by this session's permissions and was not
   retried. They drain on their own once DR-1812 and DR-1813 merge.
7. Reconciled with DR-1829 on merge: a wake ends the hold (only a limit hit at or after the newest
   wake counts), and the house pause itself writes `vendor_limit: hold`. One brake, two readers.

## Verification

- `python3 -m unittest test_lesson_builder` in `infra/nas-lesson-builder`: 218 pass, five new. With the
  hold removed from `consider()`, two of the five fail (proven to catch).
- The file parses under Python 3.8 (the NAS's interpreter); the ruff count is unchanged.
- `keep-prs-current-lane.test.js` pins the new budget and fails on the old value.
- Not verified: the hold on the NAS itself. It runs after merge, when the NAS takes main; the proof is
  two censuses an hour apart whose limit-failed rows show no new attempts while the limit stands.
- Not verified: that two per run clears the backlog. The measure is queued jobs on 2026-12-09.
