# DR-1740: a spent budget measures code that no longer runs

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A — the re-offer rule only; the standard, the gates and the brakes are untouched
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_builder.py`, `test_lesson_builder.py`
**Pairs with:** DR-1696 (the repair retry this makes measurable), DR-1641 + DR-1676 (the budget raises this replaces), DR-1202, DR-0075, DR-0076 §3, DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

DR-1696 shipped the repair retry — the fix for a two-week stall's root cause —
and the NAS took it: the 2026-11-30T21:07Z receipt reads `669717a1745b525a`,
exactly what `origin/main` computes. It cleared nothing, and not because repair
fails. **The repair path was offered not one row:** every waiting teaching had
spent its budget under the PREVIOUS code, and nothing re-offers it on a change.

## What was measured

40 rows waiting (run 46513433600). Against the 2026-11-26T12:10Z baseline by
row-id diff: **nothing cleared**, 7 arrived. The whole queue is exhausted — 24
`failed after 5`, 10 `rate-limited after 7`, 5 crashed, 1 other — `building
now: 0`, fault classes unmoved.

Third instance of one friction, named twice in the `MAX_ATTEMPTS` note and
deferred with `re-review: 2026-12-03`: failure tags carried no builder code, so
"the gate changed, try once more" could not reach the rows the old code refused.
Both earlier instances were paid for with a blanket budget raise (DR-1641,
DR-1676) — a lever needing another raise at every change.

## Impact

A builder change re-offers its own rows, so it is measurable next cycle instead
of invisible, and the budget stops being the lever. Quality is untouched: a
re-offered row meets the same gates, and its attempt REPAIRS the closest draft.

## Decision

1. **The code is recorded WITH the claim** — one atomic statement, once per
   attempt (`build-code@<ts>:<code>`, from the same `.code.sha` the census
   reports, so a row and the receipt name one build by construction).
2. **An exhausted row whose budget was spent under another code earns ONE more
   attempt.** The claim records today's code, so taking the grant spends it: no
   counter to keep, and no path that re-fires.
3. **On the way in, never on the way out.** A build that crashes, times out or
   loses its process still spent the attempt; recording on failure would re-fire
   the grant forever on exactly those builds.
4. **An unreadable `.code.sha` grants nothing** (DR-0076 §8).

## Verification

- **144 cases green** (4 new). Proven to catch five ways: a grant that re-fires;
  one that fires with no code; reading list order instead of the newest offer;
  recording on failure; caching the code at start-up.
- The no-code revert **found a hole in this change's own first test**: written
  on a row with no code tag, where `None != None` already answers no. Rewritten
  on the case that distinguishes it — an unreadable `.code.sha` after an offer.
- **Not claimed:** no live proof; the 40 are the next receipt's measurement.
  `re-review: 2026-12-03`.
