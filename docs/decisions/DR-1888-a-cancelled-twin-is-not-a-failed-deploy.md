# DR-1888: A cancelled twin is not a failed deploy

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one operator tool, read-only; no workflow, gate or required check changed)
**Type:** tooling
**Area:** `scripts/prove-deploy.mjs` (`verdictOf`), `app/src/__tests__/prove-deploy.test.js`
**Found by:** the agent, proving #3126's merge with the tool DR-1212 obligates
**Pairs with:** DR-1212 (the deploy proof refuses to guess), DR-1603 (the deploy lock), DR-0107, DR-0125, DR-0076 §3

## Context

One merge can fire two deploys of the same sha: the push and the lane's own dispatch. The deploy
job's lock (DR-1603) cancels whichever waits. `verdictOf` took the first completed run the API
listed, so a cancelled twin decided the verdict even when its sibling deployed the same commit.

## What was measured

2026-12-15, merge 5d3c25ad4 (#3126). Push run 49520686540 completed `success`, including the wait
for the domain to serve the build and the production boot check. Dispatch run 49520688222 was
`cancelled`. `prove-deploy --sha 5d3c25ad4076a1ad8136888a785c0ca1e87017cc` answered
**FAILED: ended cancelled**. DR-1212's own standard names this a real defect: a true-looking
answer that invites the wrong action, here a deploy nobody needs.

## Impact

Every merge whose dispatched twin is cancelled reads FAILED, and DR-0107 tells the reader to
dispatch on a failed deploy.

## Decision

`verdictOf` reads every run of the sha. Any `success` is PROVED, and the reason names how many other
runs did not decide it. A run still going is UNKNOWN. FAILED only when every run of the sha has ended
and none succeeded, naming each way they ended. Matching stays by `head_sha` alone; a green run of
another commit still proves nothing.

## Verification

- Suite 17 of 17 (four new cases). Live: the same command now answers PROVED for 5d3c25ad4.
- `prove-it-catches.mjs`: all 3 breaks proven, tree byte-identical: the old first-completed rule,
  a cancelled run ending the wait while its twin runs, and a success on any sha counting.
