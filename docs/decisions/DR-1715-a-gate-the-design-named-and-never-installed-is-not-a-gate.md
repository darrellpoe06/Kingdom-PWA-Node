# DR-1715: a gate the design named and never installed is not a gate

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** B — Learn discovery search over the whole catalog, and one CI gate
**Type:** orchestration
**Area:** `app/src/lib/learn-discover-index.json` (derived), `.github/workflows/ci.yml`, `app/src/__tests__/learn-discover.test.js`
**Pairs with:** DR-1699 (the discovery page), DR-1700 (ll347 on the shelf), DR-0076 §3 + §4, DR-0219, DR-0621
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

`main` had been red four days. Shard 1 was the process-language cluster
(DR-1706); shard 4 was a second, independent break from the same squash:
`ll347` would not resolve on the Relationships shelf. I first read the cause as
a missing `presentation-records.json` record — a wrong premise. The test reads
`learn-discover-index.json`, DERIVED, "Never hand-edit; run the script."

## What was measured

The index was derived at **995 lessons, highest `ll342`**. Re-derived from the
same mounted catalog: **1040 lessons, 51 courses, 13 departments** — **45
lessons mounted and readable, absent from search**, `ll346`–`ll349` among them.

`--check`, the generator's byte-for-byte drift mode, ran in **no job**: a grep
over `.github/workflows/` returned nothing. The suite's floor was
`INDEX.counts.lessons >= 995` — a lower bound that cannot fail while lessons
are missing. And `learn-discover.test.js:31-33` states the design out loud: a
lesson added since "is reported by the `--check` script". Delegated to nothing.

## Impact

Discovery search reaches all 1040 mounted lessons, so `ll347` resolves and the
shelf DR-1700 built is whole. `main` unfreezes. A lesson added without
re-deriving now fails CI with the command to run, instead of going silently
unsearchable — the reader's loss nobody would have seen.

## Decision

1. **The index is re-derived**, 995 → 1040, by the script, never by hand.
2. **`--check` is installed** in the guards job beside
   `one-teaching-one-lesson-guard`, the existing `vite-node` precedent. The
   gate the design named, finally built.
3. **The suite keeps its deliberate growth tolerance.** A half-written lesson
   should not red the suite; `--check` is where drift belongs, as the comment
   said. The tolerance was never the defect — the missing gate was.
4. **The floor moves to the measured 1040 / 51 / 13** — counted, not estimated.

## Verification

- **Proven to catch, both ways:** `--check` on the re-derived index exits 0
  ("is current"); restored to the stale index `main` carries, it exits **1**
  and names the command. A floor of `>= 995` catches neither.
- **66 cases green** across all three readers of the index: learn-discover 45,
  render 17, situations 4.
- **A premise of mine, corrected:** no record needed minting and no shelf id
  needed removing. "Minting one would fabricate an approval" holds for
  `presentation-records.json` — never the file the test read.
- **Not claimed:** the 45 lessons' search quality was not reviewed one by one;
  the automated floors (mean 8+ of 10) pass. `re-review: 2026-12-07`.
