# DR-2579: The root listener can read its own clone, so a live lesson leaves the line and its message goes out

**Date:** 2026-12-31
**Status:** Accepted
**Tier:** A (the builder's own git calls; no schema, no new road, no money)
**Type:** decision
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`Git.g`, `Git.trust`, `Git.trusted_env`, `Service.quiet_old`, `Db.quiet_published`, the listener's stdout)
**Sent in by:** Darrell, 2026-12-31: "Why do I have to keep coming back to ask you for this? ... Fix it! Now!", then "Review the DRs ... do gap analysis ... make sure you know exactly what you're doing and why."
**Pairs with:** DR-2343 (a finished lesson leaves the line; 0390), DR-0669, DR-1910, DR-2022, DR-2341, DR-0076

## Context

A lesson a train lands on main should leave the house's waiting line on the builder's next wake (`mark_shipped`, DR-2343). That tag is what sends him "Your lesson is published" (0311) and stops the late-lesson alarm (0252).

## What was measured

- **The census, 2026-12-30 23:47 UTC (run 52864893429, read on the NAS):** 37 lesson rows in flight; 20 of them are lessons on main, named by their own files. They include all 7 rows sent that day, built by trains #3604, #3613 and #3620, all merged. Their alarms kept ringing.
- **The builder's records:** 21 builds that day, about 35 minutes each, all rewriting L631 (`f6992c5c`, live since 2026-12-24). That is attempt 115.
- **The search is not the fault:** in the builder's clone at `/volume1/PoeTech/lesson-builder/repo`, main is current (`7e43da82e`). `mark_shipped`'s exact `git grep` returns both rows in under a second. The function `lesson_is_built(uuid,text,date)` exists.
- **The fault, run as systemd runs the listener (root, no `SUDO_UID`):** `fatal: detected dubious ownership in repository`. The clone is owned by `dpoe`; git 2.39 refuses it to root. Under `sudo` the same read passes, because git trusts `SUDO_UID`. That is why a check through `sudo` looked fine.
- **Why nobody saw it:** `shipped_rows` treats the refusal as "nothing shipped", without a word. The listener's prints were block-buffered under systemd, so the journal held no builder line at all.

## Decision

1. **Every builder git call names its trust:** `safe.directory` for the builder's own clone and the worktree in hand, never `*`. It is carried as git's command-scope config in the environment (`GIT_CONFIG_COUNT/KEY/VALUE`), so no argument moves, and a count already set is extended. This repairs `mark_shipped` and `redo` (DR-2341), which run in the root listener. Builds already run as the clone's owner and are unchanged.
2. **The listener's lines reach the journal as they are printed** (line-buffered stdout).
3. **News rings, a backlog does not.** A lesson that joined main within two days sends its message. One live longer is marked without one, as 0390 marked the 92 (`LESSON_QUIET_AFTER_DAYS`, default 2).

## Impact

- Until this lands, every train-built lesson stays "waiting": his phone says it is late, never that it is live, and a tower spends its hours rewriting it.
- After it lands, the first wake marks the 20 rows. About 9 recent ones send one message each; the rest are quiet. The tower moves on to the 17 rows that really wait.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Arrivals card and "Your lesson is published" push (0311), Your lessons, the census, the late-lesson alarm (0252) | done on merge |
| Every person | Darrell's rows, and a member's: their lesson also leaves the line once live | done |
| Not in the app yet | Nothing; the fix is in the builder the app reads from | done |
| What was already there | `mark_shipped`, `redo`, every build's git, the stuck-ref heal (DR-1232) with its argv tests | kept |
| What could be lost | Old lessons' messages, held by design (DR-2343); a build's push credential, kept because the env is extended, never replaced | kept |
| Every road in | Trains (Research door, Gmail), the house builder's own lessons, hand-built lessons naming a row | done |
| When it fails | A marking failure is now logged and seen in the journal, never silent | done |
| Who watches it | `TheRootListenerCanReadTheClone`, `NewsRingsABacklogDoesNot`, the census, lesson-builder-health | done |
| Signed in as them | Darrell's phone: the next train's lesson arrives as "Your lesson is published" | open: Darrell; re-review: 2027-01-02 |

## Verification

- `TheRootListenerCanReadTheClone` uses real git with `GIT_TEST_ASSUME_DIFFERENT_OWNER=1`. Bare git is refused, as on the NAS. The builder reads its clone and its worktree. Trust names paths, never `*`, and extends an existing count.
- **Proven to catch:** without the trust, the read fails with the NAS's own "dubious ownership" error.
- `NewsRingsABacklogDoesNot`: the old lesson is held and the new one rings; a database without the hold still marks.
- All 427 builder tests pass. `nas-python38-guard` reports 164 files on 3.8.20, 0 findings. Ruff findings are unchanged from main (195).
- **On the NAS after the merge:** the census shows the 20 rows gone from the waiting line, and the builder's journal says "left the line". `re-review: 2027-01-01`.
