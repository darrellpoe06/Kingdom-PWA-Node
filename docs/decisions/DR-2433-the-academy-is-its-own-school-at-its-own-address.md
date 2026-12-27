# DR-2433 — Poe Properties Academy is its own school at its own address, in private preview

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0313 (Poe Properties has its own door), DR-0958 (the path is the door)

## Context

An educational and revenue division is to be built on the book From Property to Prosperity. Phase 1 is the design, page structure, navigation and experience, reviewed before anything is public.

## What was measured

- The built app in a browser, 2026-12-27: the Academy pages at widths 344, 390, 690, 820, 884 and 1440 had no sideways scrolling and no page errors.
- A signed-out visitor at `/academy/` got the holding page with no price.
- `/properties/app/` still showed its doors and did not mention the Academy. Rentals and the video were not checked, because the local build had no backend.

## Decision

1. The Academy lives at `/academy/`, in `app/src/modules/academy`, with its own page, navigation and look.
2. It is a private preview for the two stewards until the design is approved.
3. The homepage banner is built and is not placed on the Poe Properties homepage until that approval.
4. No payment, enrollment or student account is active, and no permission or table changes.
5. The repository is public, so only chapter titles, section headings and worksheet names come from the manuscript. No lesson prose.

## Impact

No existing page changes. One new address and one new lazy chunk.

## Verification after merge

Not yet merged. After a merge: confirm the deploy ran on the merged commit, open `/academy/` signed out (holding page) and signed in as a steward (preview), confirm the `/academy/*` rewrite does not loop on Cloudflare Pages, and confirm `/properties/` is unchanged.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The gate keeps visitors out of the pages and does not keep the page code secret | agent | open: serve paid content only after a server-side check; re-review: 2027-01-10 |
| Student permissions and data separation are planned, not built | Darrell | open: approve the plan in the module README; re-review: 2027-01-10 |
| Course descriptions and intended-audience wording are drafts | Darrell | open: read and correct; re-review: 2027-01-03 |
| Prices and copy are in one source file, not yet editable in the app | agent | open: Phase 2 table and editor; re-review: 2027-01-10 |
