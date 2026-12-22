# DR-2178: PoeTech is the name; Family Operating Systems explains the tool

**Date:** 2026-12-22
**Status:** Accepted (held for Darrell's review before merge: front-door name)
**Tier:** B
**Type:** correction
**Area:** visible text across `app/src`, `app/index.html`, `app/public` manifests, the tests that pin that text, and the lists generated from it
**Sent in by:** Darrell, 2026-12-22: PoeTech is the name, it always was, and the other phrase explained the tool.
**Reserved:** `refs/heads/reserve/dr-2178` on origin.
**Supersedes:** DR-2095
**Pairs with:** DR-0065, DR-0076

## Context

On 2026-12-19 a session read Darrell's word about the header as an order to stop saying PoeTech anywhere. DR-2095 then replaced the name with the description across the app. Darrell corrected that today, twice.

## What was measured

- #3293 (`1198a3ad1`) changed 268 files, and DR-2095 counts 638 visible places.
- Before it, the header already read Family Operating Systems as the line that explains the tool, beside the PoeTech name. That is what Darrell describes.
- Reversing it on main at `e8ecbae5f` met five conflicts: one lesson file and four lists. No later lesson says the phrase.

## Impact

The name returns to the page title, the home-screen icon, the About page, the store, help and lessons, and the $39 tier reads PoeTech+ again. A phone that already installed the app may show the old icon name until it takes the update.

## Decision

1. PoeTech is the name of the company and the app.
2. Family Operating Systems is the description of the tool. It stays where it was before 2026-12-19, and it never replaces the name.
3. The visible text of #3293 is reversed as it stood. Later fixes to the same files are kept.
4. DR-2095 stays in the ledger, marked superseded.

## Not done

- The hourly lesson intake and its lesson session are told never to write PoeTech. That instruction lives outside this repository and Darrell has the line to send. `re-review: 2026-12-23`

## Verification

- Lint, the guards and the tests that `scripts/tests-touching.mjs` selects, reported on the pull request.
- After merge: the live page title reads PoeTech Family OS.
