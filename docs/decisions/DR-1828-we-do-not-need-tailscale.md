# DR-1828: We do not need Tailscale

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- a guard rule, one action's wording, one Layer 0 line; no road removed
**Type:** ways
**Area:** `app/src/lib/ari-integrity-guard.js`, `.github/actions/join-tailnet/action.yml`, `CLAUDE.md` (the road order), `app/src/__tests__/we-do-not-need-tailscale.test.js`
**Pairs with:** DR-1360 (the NAS initiates every road), DR-1159 (the order of roads), DR-0108 (review our Ways), DR-0111 (do not re-ask), DR-0236

## Context

Darrell, 2026-12-08: *"Why do we keep thinking we need Tailscale?!"* In one
session the agent twice handed him a tailnet key to mint, after a runner's
tailnet join failed. DR-1360 already settled that the NAS initiates every
road; the inbound tailnet road is retired as each workflow is reversed. The
key ask came back anyway because three places still taught it.

## What was measured

- **The work never needed the join.** Run 48172344874 (22:04Z) failed its
  tailnet join (`invalid key: API key does not exist`) while the public served
  census (`scripts/served-lesson-queue.py`, the NAS-published road) counted all
  120 home-builder rows in the same hour. The value was already published.
- **Three teachers of the wrong road.** (1) `join-tailnet/action.yml` told the
  reader to "mint a fresh Reusable" key on failure. (2) `CLAUDE.md` put "a
  GitHub runner over the tailnet (`TS_AUTHKEY`...)" first in the road order.
  (3) The ari-integrity-guard blocked an un-evidenced hand-ask but let an
  evidenced key-ask through.
- **The residue:** 67 of 111 workflow files still name `TS_AUTHKEY`.

## Impact

A dead join reads as noise, never as a thing to hand Darrell. The order of
roads now starts with what the NAS publishes. The guard refuses any sentence
that pairs a tailnet credential with a mint/new/only-you ask.

## Decision

1. **Road order (CLAUDE.md, DR-1159 amended):** (1) what the NAS publishes
   (DR-1360); (2) a runner or ConnectBot road that already reaches it, masked;
   (3) a hand, only for a value only Darrell can mint.
2. **Guard:** `askedForTailnetKey` in the ari-integrity-guard adds the problem
   `asked-for-a-tailnet-key`, evidence or not.
3. **Action wording:** a failed join says no key is wanted and points at the
   published road.
4. **Residue:** the 67 workflows that still name `TS_AUTHKEY` are reversed to
   published roads under a down-only count. `re-review: 2026-12-22`.

## Verification

- `we-do-not-need-tailscale.test.js`: the three sentences sent 2026-12-08 and
  the evidenced key-ask are blocked; three neutral sentences pass; the action
  no longer says "mint a fresh Reusable" and cites DR-1828.
- Measured against the guard as it stood (HEAD): it caught 2 of the 4
  sentences (as an un-evidenced hand-ask) and passed 2: the OAuth/`TS_AUTHKEY`
  sentence and the one citing a failing run. The new rule blocks all 4.
- `claude-md-budget.test.js` passes (CLAUDE.md 57836 B, under 57891 B).
