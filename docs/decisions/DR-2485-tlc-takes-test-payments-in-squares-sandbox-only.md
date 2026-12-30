# DR-2485 — TLC takes test payments in Square's sandbox only

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell ("proceed with the Square test-mode integration for TLC Therapy Solutions only"; do not enable live payments until approved and the service prices confirmed)
- **Extends:** DR-0003 (no PHI), DR-2471 (billing sits with the TherapyNotes client portal)

## Context

TLC needs copay and self-pay card payments proven before any real charge: success, decline, receipts, refunds, no double charge, reconciliation, no clinical detail, and test money kept out of the books.

## What was measured

- Tests against a stand-in Square: 12 cases, including a repeat-charging Square that the run fails on.
- The app's Billing & Payments card opens the TherapyNotes client portal (DR-2471). A Square payment does not post to a client's TherapyNotes balance.
- Not yet run against Square's own sandbox: the run is the workflow below.

## Decision

1. There is a test mode and no live mode. The code names only Square's sandbox host, so the $1.00 price cannot reach a real card.
2. Square is told a random reference and "Copay" or "Self-pay": no name, email, service, diagnosis or date of service. Cards are typed on Square's page.
3. No PoeTech table is written. Square's sandbox records are the only record, so a test cannot appear as revenue.
4. Only an owner or admin of the TLC office can open a test checkout, see results or refund; the database decides (0193). No permission changes.
5. One request has one idempotency key; a report names any reference charged twice.
6. The workflow uses `TLC_SQUARE_SANDBOX_TOKEN` when saved, else the sandbox token already saved.

## Before any live payment (not built)

The owner approves; confirms the business bank account connection in Square; confirms the self-pay prices and how a copay amount is set per client; decides how a Square payment is posted to TherapyNotes, or keeps TherapyNotes processing; reviews Square's HIPAA Business Associate Agreement; TLC has its own Square location and token; a live ledger, signed webhook, receipts and refund authority are designed and tested.

## Impact

One function, one panel under TLC's Revenue view, one dispatch-only workflow. No database change.

## Verification

`app/src/__tests__/tlc-pay.test.js`.

Measured 2026-12-28 after merge:

- Workflow run 52354866432 against Square's sandbox: 19 of 19 checks passed, using the saved sandbox account (TLC has no token of its own yet).
- Live: `/api/tlc-pay` answers test mode; signed-out report, link and refund are refused with 401.
- Live: `/tlc/app/` serves the panel's code (run 52359249244); the public pages load with no page errors and no sideways overflow at 390 and 1280 px (run 52358991787).

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Sandbox checks against Square | agent | 19 of 19 passed on 2026-12-28: closed |
| The panel is not observed in a browser on the signed-in app | owner | open: first test payment; re-review: 2027-01-04 |
| A card declined on Square's own checkout page is not exercised (checked at Square's payment API instead) | agent | open: before live design; re-review: 2027-01-25 |
| Which processor TLC keeps for live: Square or TherapyNotes | owner | open: after the sandbox test; re-review: 2027-01-25 |
