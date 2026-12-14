# DR-1826: sov97 re-reviewed: the final cause is still unpublished

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- one lesson's tiers brought current; no claim raised past its evidence
**Type:** lesson
**Area:** `app/src/lib/sovereign-ai-class.js` (sov97), `scripts/sov97-fill.mjs`, `scripts/re-review-baseline.json`, the sov97 and ratchet tests, the Learn integrity baseline
**Pairs with:** DR-1572 (sov97 and its `re-review: 2026-12-03`), DR-0075, DR-0076, DR-0100, DR-1444 (the overdue ratchet)

## Context

DR-1572 Decision 3 promised to read the investigators' finding on the
2026-11-13 ground stop and the provider's incident review, and to correct the
lesson's tiers from what is published. Due 2026-12-03; it ran 2026-12-08, when
Darrell asked for the overdue re-reviews to be worked while CI ran.

## What was measured

- **The road is still shut.** Six article pages (the business, news and
  provider-report hosts) were fetched: every one failed at DNS (`ENOTFOUND`).
  So the evidence is web-search results again, as on 2026-11-19, read in this
  session; no page body was read.
- **Ground stop:** search results report a PRELIMINARY finding: a contractor's
  router work sent a flood of connection requests that overwhelmed legacy
  equipment; the contractor blames the router's incompatibility and the two
  accounts conflict; no final report was found. Tier: reported, preliminary.
- **Provider:** secondary outlets describe a latent defect in its gateway
  servers, set off by a failover under heavy load; the provider's own report
  was not read and outlets disagree on whether the final one is out. Tier:
  reported.

## Impact

The lesson's NOT VERIFIED line on the final cause was still true, so it stays.
What changed is that it now says what the second look found, in every band
(child, youth, teen, adult, senior), so no reader meets a stale "under
investigation" with no date. The overdue-promise ceiling comes down 80 to 79.

## Decision

1. Keep the final ground-stop cause NOT VERIFIED; add the preliminary finding
   and the provider's described cause as REPORTED, with the dispute named.
2. Next look `re-review: 2027-03-08`, or sooner if a final report is published.
   Read it at the source from a session whose network reaches those hosts.
3. sov96, sov98 and sov99 carry the same 2026-12-03 date but other promises
   (the home server's loop today; whether a vendor's tool works as described;
   Darrell's phone test and the home voice). They are not cleared here and
   stay on the ratchet baseline.

## Verification

- The sov97 suite passes 24 of 24, including the four-band ladder; the share
  floors failed once (child 0.49) when only the adult text grew, and were met
  by giving every band the finding.
- The ratchet guard went red on the cleared promise; after `--generate` it is
  OK at 79, and its test (16 of 16) is re-pinned with a dated note.
- The integrity baseline flagged only sov97 before it was re-measured, in a
  commit of its own.
