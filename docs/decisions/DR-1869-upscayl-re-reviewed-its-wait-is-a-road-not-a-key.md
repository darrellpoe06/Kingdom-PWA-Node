# DR-1869: Upscayl re-reviewed: its wait is a road to the tower, not a key

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (one candidate's next step and date; no code path, no schema, nothing leaves the house)
**Type:** decision
**Area:** `app/src/lib/open-source-candidates.js` (the Upscayl entry, DR-1099)
**Pairs with:** DR-0075 (nothing parked forever), DR-1099 (the candidate), DR-1507 (its 2026-11-16 re-review), DR-1828 (we do not need Tailscale), DR-1805 (the house runner)

## Context

The Upscayl entry's `reReview: '2026-12-14'` passed, and `re-review-ratchet-guard` went red on main (9 past due in the file against a ceiling of 8). That turned every open PR's `app — lint + guards` red, including lesson PR #3073. DR-0075 asks for a re-review, not a new ceiling.

## What was measured

- `re-review-ratchet-guard` on `origin/main`: FAIL on this file, 9 past due, up from 8. After this change: OK, 79 past due, all on the baseline.
- The 2026-11-16 re-review (DR-1507) dated the wait to the tailnet's dead key. DR-1828 (2026-12-08) settled that no work waits on that key, so that reason no longer stands.
- The only house runner (DR-1805, `house-runner-arm.yml`) runs on the NAS. The NAS has no Vulkan GPU (the entry's own `hardware` line). `infra/device-availability/pipeline-nodes.json` lists dev-gpu-node-1 as the Windows 4070 tower, with no runner or published road to it found in `.github/workflows` or `infra`.
- NOT re-read: upstream activity for upscayl / upscayl-ncnn. This session's GitHub access reaches only this repository. The no-commits constraint stands as last measured.

## Decision

The verdict stays `pilot`, still wanted. The next step now names the real gap: a road to dev-gpu-node-1, or a hand at that tower, for the one placement. The batch job is unchanged. `reReview: 2027-01-12`, about four weeks, the same sizing as before.

## Impact

Main's guards go green again for this file, and every open PR stops failing on it. No placement, purchase or install is made. The record stops naming a reason DR-1828 retired.

## Verification

`node scripts/re-review-ratchet-guard.mjs`: FAIL on `origin/main`, OK after this change. Lint on the edited file is in the commit body. `re-review: 2027-01-12`.
