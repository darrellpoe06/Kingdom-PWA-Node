# DR-1886: A ledger line merged twice is kept once

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** process
**Area:** `scripts/resolve-ledger-conflicts.mjs`, `app/src/__tests__/a-ledger-line-merged-twice-is-kept-once.test.js`
**Sent in by:** Darrell, 2026-12-14 and 2026-12-15: fix the lesson pipelines so lessons are made without stopping; our processes work together without assistance.
**Pairs with:** DR-1877, DR-1602, DR-1369, DR-0644, DR-0076

## Context

A lesson can ride two branches: its own pull request, and a branch that carries it with others (DR-1877). Each places its usage-ledger line at a slot read from the id (DR-1602). The table is a different length on each side, so the two slots differ.

When the lesson merges on its own and main is then merged into the carrying branch, git sees two different insertions and merges the file cleanly as text. No conflict is reported, so the resolver's union by id (DR-1369) never runs. The line stands twice, and the ledger check fails on a duplicate id.

## What was measured

- Three times on #3120 on 2026-12-15: L386 (#3074), L388 (#3073) and L398 (#3102). Each was pushed with the doubled line and failed `app — lint + guards` on it.
- A CI run was taking 1.5 to 2 hours that night and waiting up to 76 minutes for a runner, so each doubled line cost one cycle of that.
- The test rebuilds the case with real git: two placements of one entry, a clean merge, zero unmerged files, and the entry present twice.

## Impact

The carrying branch heals itself. `keep-prs-current` already runs this resolver after it merges main (DR-0644), and a hand merge runs the same script, so neither pushes a doubled line again. Nothing changes for a ledger that holds each id once: it is returned byte for byte.

## Decision

1. After a merge, the resolver reads the usage ledger even when git reported no conflict in it.
2. The same id with the same content is one fact written twice. The first is kept and the drop is logged by id.
3. The same id with different content is two claims. No rule can pick between them, so both are left and the ids are named for a hand. This is the rule the union by id already keeps.
4. The ledger's own check still runs last and still has the final word.

Not done here: placing both branches' lines at one slot so git sees one insertion. The slot depends on the table's length, which differs by branch. re-review: 2026-12-22, with the lasting fix DR-1877 names (shared files derived on main).

## Verification

- `app/src/__tests__/a-ledger-line-merged-twice-is-kept-once.test.js`: 4 tests pass. The first shows the doubled line is there before the resolver runs, then one copy after, with the other 12 entries intact.
- Proven to catch: with the resolver change set aside, the test file fails.
- `resolve-ledger-conflicts.test.js` and the keep-prs suites: 64 tests pass alongside.
- Not measured: a live `keep-prs-current` run on a doubled line. The next lesson that merges on its own while #3120 is open will show it.
