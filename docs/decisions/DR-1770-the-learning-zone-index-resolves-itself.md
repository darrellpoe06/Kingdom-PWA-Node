# DR-1770: The Learning Zone index resolves itself in a merge

- **Date:** 2026-12-01
- **Status:** Accepted
- **Tier:** A (repo tooling and one test; no app surface, no schema)
- **Type:** lane
- **Area:** `scripts/resolve-ledger-conflicts.mjs`, `app/src/__tests__/the-discover-index-resolves-itself.test.js`
- **Pairs with:** DR-0644 (the ledger merges resolve themselves), DR-1369 (the usage ledger joined), DR-0103 (motion is the default), DR-0076 §3 (proven to catch)

## Context

`app/src/lib/learn-discover-index.json` is generated from the lesson sources by `scripts/derive-learn-discover-index.mjs`. Every lesson PR changes it, so every lesson landing on `main` puts every other open lesson PR in conflict on it. `keep-prs-current` only resolves the files in the resolver's list, and called this one "the owner's call".

## What was measured

On 2026-12-01 the runner queue stood at about two hours. #2930 and #2981 had each finished fully green and then lost several CI rounds to this one conflict when `main` moved. #2978 met the same conflict twice in one day, and each time the fix was the same three steps by hand: take either side, run the deriver, stage the result.

## Impact

A lesson that was already done waited hours for a file no person writes. The waiting grew with the number of lesson PRs open at once.

## Decision

1. `learn-discover-index.json` joins `RESOLVED_FILES`. Like `legibility-health.json` it is never merged as text.
2. When it is in conflict, the resolver takes either side to clear the conflict, regenerates it from the merged lesson sources with `scripts/derive-learn-discover-index.mjs` under the app's own `vite-node`, and stages it.
3. A runner without the app's dependencies (`keep-prs-current`) installs them once, the first time a branch needs it (`npm ci --ignore-scripts --no-audit --no-fund` in `app/`). Branches that do not conflict on the file pay nothing.
4. If regeneration fails, the resolver fails loudly (exit 1) and nothing is pushed. `learn-discover-index-is-fresh.test.js` still proves the result in CI.

## Verification

- `the-discover-index-resolves-itself.test.js`: 3 pass. Two lesson branches conflict on the index in a real throwaway repo. The resolver regenerates it with both lessons, stages it, and leaves zero conflict markers.
- Proven to catch: a deriver that fails makes the resolver exit 1 and name the file. With the index taken back out of `RESOLVED_FILES`, all 3 tests fail.
- The existing `resolve-ledger-conflicts.test.js` and `the-pointer-is-derived.test.js` still pass (63 in all). The resolver still imports nothing of its own, so the copy `keep-prs-current` runs from `$RUNNER_TEMP` works.

re-review: 2026-12-08, count the lesson PRs that `keep-prs-current` resolved on this file that week, and the CI rounds that were not lost.
