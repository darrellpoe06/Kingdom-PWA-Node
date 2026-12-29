# DR-2522: n8n was already dead, and our own check kept calling it broken

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** A (one probe target and dead files leave; no data, no access)
**Type:** retirement
**Area:** `infra/nas-loops/loops/health-check.sh`, `infra/nas-loops/registry.json`, `scripts/system-flow-registry.mjs`, `app/src/__tests__/n8n-is-gone.test.js`, `infra/n8n/`
**Sent in by:** Darrell, 2026-12-29, 4:12 PM CT: "I hate n8n... it keeps breaking!!!!!!! DRs!!!!!!!!!?"
**Pairs with:** DR-0083, DR-0132, DR-0218, DR-0617

## Context

n8n was retired to zero (DR-0218). DR-0617 took it out of the app and held a few pieces "until the n8n container is stopped", to be looked at on 2026-10-01. Nobody looked.

## What was measured

- The NAS lists the container as `Exited (128) 2 months ago` (nas-health run 52604090441, 2026-12-29 2:11 PM CT).
- The hourly health check still asked for it. At 1:07 and 2:07 PM it read `3/4 healthy: n8n:DOWN(000000) ollama:200 photo-local:200 funnel:200`, and failed. Everything alive was well.
- No code in the app calls it. No mail about it arrived in three weeks except our own test mail, which lists a job with n8n in its name.

## Decision

1. The hourly check no longer asks for n8n. It fails only for something that is meant to be up.
2. The key rotation for n8n's bank feed leaves, with its script and its one export. The bank feed has been plain Python since DR-0083.
3. The old workflow exports in `infra/n8n` leave.
4. The test that watches for n8n now has nothing on its held list of calls. A new call fails the build, and so does putting n8n back in the hourly check.

## Impact

A real failure on the NAS is no longer hidden behind one that never mattered. Nothing that works changes. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the hourly check, the exports, the rotation | gone | closed |
| Every person: whoever gets the alert | hears only of what is meant to be up | closed |
| Not in the app yet: the dead container and its line in the compose file that also runs the bell and Ollama | stopped, not removed | open: it leaves on his word; re-review: 2027-01-05 |
| What was already there: the bell, Ollama, the photo server | untouched | closed |
| What could be lost: the exports | kept in the history of this repository | closed |
| Every road in: the old `/n8n` address | nothing calls it or answers it; four lessons teach from its file | open: it leaves with their rewording; re-review: 2027-01-05 |
| When it fails: the test job's name | it still says n8n because GitHub requires that exact name | open: a setting in GitHub; re-review: 2027-01-05 |
| Who watches it: every release | `n8n-is-gone.test.js` | closed |
| Signed in as them: nobody | no page changes | closed |

## Verification

`n8n-is-gone.test.js`. After it lands, the next hourly line reads `3/3 healthy`.
