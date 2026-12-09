# DR-1825: two lessons landing never meet in the discover index

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- a generated file's layout; the page reads the same lessons, order, weeks, counts and short links, measured equal
**Type:** orchestration
**Area:** `scripts/derive-learn-discover-index.mjs`, `scripts/learn-discover-weights.json`, `app/src/lib/learn-discover-index.json`, `app/src/lib/learn-discover-search.js` (`restoreDiscoverIndex`), `LearnDiscover.jsx`
**Pairs with:** DR-1602 and DR-1536 (the same Way for INDEX rows and ledger lines: place, never append), DR-0644, DR-0103, DR-0076 §3, DR-0075
**Session note:** `docs/99-session-notes/2026-12-08-two-lessons-landing-never-meet-in-the-discover-index.md`

## Context

`learn-discover-index.json` was one 2.8 MB line. Every lesson landing on main put
every open lesson PR into conflict on GitHub, whose merge runs no driver; each
re-merge restarted about an hour of CI, so on 2026-12-08 #3041 (ll369) and #3048
(ll371) were re-merged four times and never found a quiet hour to land. Darrell
asked for the index split per line, tested beforehand (his standing Way).

## What was measured

Each design was tried on the real trees before it was built (note has the runs):
a plain per-line split still gave **17 conflicts** (sov110 vs ll371), because
search words were ranked by rarity across the whole catalog: one new lesson
rewrote ~750 lines. With a pinned rarity table the merge was clean but WRONG: a
lesson's week is its place in its course (`week: i + 1` in every course, 1091 of
1091) and order is hand-curated (ll61 before ll60), so a stored place shifted for
later lessons and two PRs making the same shift merged silently (ll376 kept 368
where the truth was 369). That is why position is not on a lesson's line.

## Impact

A landing no longer conflicts a lesson PR in another course, or in a different
place of the same course. Two lessons in the SAME place of one course still
conflict, as their course's own source list does. Weights drift slowly until a
refresh; refreshing rewrites every line, so do it with the lesson queue empty.

## Decision

1. **Rarity is a committed snapshot** (`scripts/learn-discover-weights.json`),
   refreshed on purpose with `--refresh-weights`; an unseen word counts as one.
2. **No totals and no position on a lesson line.** Catalog order is its own
   `order` section, one `[course, id]` per line; `restoreDiscoverIndex` puts the
   order back and derives week, each course's `n` and `counts`.
3. **Lesson lines in sha1(id) order**, so two new lines never land together.
4. **The Way:** a change to how a shared file merges is tried on real branches,
   and the merged result is checked against a fresh regeneration, before building.

## Verification

- **Same content:** restored = main's index, keys sorted: 1091 lessons in order
  with weeks, courses with `n`, `counts`; short links 1091/1091 identical.
- **End to end, real PRs:** this branch merged into #3041, #3048 and #3060 (L377):
  each changes 2 lines; every pair merges with 0 conflicts; all three merged
  together give 0 conflicts and an index `--check` calls current.
- **Proven to catch:** the new test goes **5 red** on main's one-line file; the
  21 index test files pass (269 tests), lint and `verify:gates` clean.
- **Not claimed:** that weights never need care. `re-review: 2027-03-08`, or at
  +10% catalog: measure ranking drift, refresh with the queue empty.
