# DR-1881: An unknown from a stale ledger is not an answer — the sweep refuses rather than permitting a duplicate

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one freshness reading and a refusal path in a read-only script, five test cases; no schema, no surface, no workflow)
**Type:** orchestration (the lesson intake lane's duplicate guard)
**Area:** `scripts/lesson-row-shipped-sweep.mjs`, `app/src/__tests__/a-row-already-shipped-refuses-to-build.test.js`
**Pairs with:** DR-1270 (the connector is a different database; §37 names the false unknown as the dangerous direction), DR-1250 (a shipped lesson does not go on waiting), DR-0610 (one teaching, one lesson), DR-1249 (a read that fails must not read as a clean result), DR-0125 (unknown freshness never reads as fresh), DR-0076
**Session note:** `docs/99-session-notes/2026-12-15-the-sweep-read-the-wrong-tree.md`

## Context

The sweep exists so a build lane can refuse a row the ledger already names. It reads `docs/decisions/` from the checkout it runs in — and a stale checkout is exactly as readable as a current one. DR-1270 §37 fixed two ways this tool could answer `unknown` about a shipped row and called that direction the dangerous one, because it permits rebuilding a lesson the congregation can already read. This is a third way, found by walking into it.

## What was measured

| what | measured |
| --- | --- |
| the run | 64 waiting row ids swept on 2026-12-15 from `/home/user/Kingdom-PWA-Node`, which sits on `claude/account-backup-storage-purge-xr35o0` at `9cb22ab7f` |
| what it answered | `unknown` — "no decision record names it" — for 33 of them |
| what was true | **7 of those 33 are named in shipped records**: DR-1835, DR-1839, DR-1846, DR-1847, DR-1849, DR-1852, DR-1856 |
| the one that exposed it | `c5fc2e13` read `unknown`, while DR-1852 names it in its own **Sent in by** line and `ll396-the-ear-trieth-words-the-speaker-who-was-uninvited.js` is on main |
| the cause | not matching — the tree. 63 records that exist on `origin/main` were absent from that checkout, DR-1852 among them |
| re-run on a current tree | the same ids came back `SHIPPED`, naming their records |
| cost had it not been caught | up to 7 duplicate lessons, the harm DR-0610 forbids and DR-1250 measured — reached, as DR-1270 §29 puts it, "by a second, independent route," now a third |

## Decision

1. **The freshness of the ledger is part of the reading.** `ledgerFreshness()` lists `origin/main`'s `docs/decisions` and asks whether this checkout holds every record in it, returning `current`, `stale` or `unprovable`. One local `git ls-tree`, **no network** — fetching is the caller's job, and a checkout whose own `origin/main` ref is old reports `unprovable` rather than being trusted.
2. **BEHIND IS NOT A REFUSAL WHEN THE GAP IS READABLE.** The only unknowns a stale tree can get wrong are those named in the records it is missing — and `git show` can hand those over. So the CLI sweeps the gap too, and an id unknown here but named there is reported `SHIPPED … (found only on origin/main)` with exit 1, the refuse-to-build a lane already understands. A caller gets the right answer rather than no answer. Refusing on any behind-by-anything branch would redden every PR in a repository whose main moves hourly — the cry-wolf cost P53 names, and the reason the refuse-on-stale version is not what shipped.
3. **AHEAD IS NOT STALE.** The first version compared the two tree hashes and called any difference stale, which made the guard refuse on every branch that ADDS a record — every lesson branch, and the branch that introduced it. Its own case caught that within the hour. What causes a false unknown is a record main has and this tree LACKS; one this tree adds can hide nothing. So the reading asks only what is missing.
4. **A `SHIPPED` verdict is deliberately left alone.** A hit from a stale tree is still a record that exists, and refusing to build on it stays the safe direction. This only ever withholds an `unknown`; it never weakens a refusal, as DR-1270's own note on relabelling requires.
5. **`unprovable` still refuses, and so does a gap that cannot be read** (exit 2). Missing git, a missing `origin/main`, an empty listing, a record `git show` will not produce — treating "I could not check" as "it is fine" is the whole defect restated. An empty listing matters on its own: zero-missing-of-zero would read as `current` and pass the entire gate, which is what `git ls-tree` returns when run from a subdirectory, since it scopes to the working directory.

## Impact

The tool can no longer tell a build lane a live lesson is unbuilt because the lane happens to be standing in an old worktree. That is a failure a reader cannot see, which is why it belongs in the instrument rather than in a habit.

## Verification

10 cases added to `a-row-already-shipped-refuses-to-build.test.js` (18 → 28, all green): a tree holding every record reads current; **a branch that adds one still reads current**; a record present on main and absent here reads stale and is named; an unresolvable `origin/main` and a missing git each read `unprovable` and explicitly not `current`; an empty listing is `unprovable` rather than vacuously current, since zero-missing-of-zero would pass the whole gate on a broken read; and the live repository reads `current`.

**Proven to catch on the real case, end to end:** with the guarded script placed in the 65-records-behind checkout, `c5fc2e13-4f64-4683-a285-2953b8cf7928` prints `SHIPPED … named in DR-1852 (found only on origin/main -- this checkout lacks that record)` and exits **1**, where before it printed `unknown` and exited 0. **Proven in both other directions, each found by the suite rather than by reading:** the tree-hash version failed three cases including the one written to catch permanent refusal, and the refuse-on-stale version failed the two existing clean-unknown CLI cases the moment main moved two records ahead — which is how often this repository's main moves.
