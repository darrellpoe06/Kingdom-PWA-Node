# DR-2427 — Poe Properties Academy is its own school at its own address, in private preview

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0313 (Poe Properties has its own door), DR-0958 (the path is the door)

## Context

An educational and revenue division is to be built on the book From Property to Prosperity. Phase 1 is the design, page structure, navigation and experience, reviewed before anything is public.

## Decision

1. The Academy lives at `/academy/`, in `app/src/modules/academy`, with its own page, navigation and look.
2. It is a private preview for the two stewards until the design is approved.
3. The homepage banner is built and is not placed on the Poe Properties homepage until that approval.
4. No payment, enrollment or student account is active, and no permission or table changes.
5. The repository is public, so only chapter titles, section headings and worksheet names come from the manuscript. No lesson prose.

## Impact

No existing page changes. One new address and one new lazy chunk.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The gate keeps visitors out of the pages and does not keep the page code secret | agent | open: serve paid content only after a server-side check; re-review: 2027-01-10 |
| Student permissions and data separation are planned, not built | Darrell | open: approve the plan in the module README; re-review: 2027-01-10 |
| Course descriptions and intended-audience wording are drafts | Darrell | open: read and correct; re-review: 2027-01-03 |
| Prices and copy are in one source file, not yet editable in the app | agent | open: Phase 2 table and editor; re-review: 2027-01-10 |
