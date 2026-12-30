# DR-2281: An applicant sends their pay stubs and papers

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-2248 (past applications), DR-0936 (papers), DR-2280
- **re-review:** 2026-12-30

## Context

Darrell: *"Why not leave the whole form open... also a place to upload paystubs... etc!!!"*

## What was measured

The old Google form took pay stubs. The app's application never had a place for them, and DR-2248 left the old ones in Google Drive.

## Impact

Moving to our own form lost something the old one did.

## Decision

1. The application takes up to twelve papers, pictures or PDF, five megabytes each: pay stubs, benefit and voucher letters, a landlord's letter. A phone photo is made smaller first.
2. They can be added while applying, right after, or later from the applicant's own link while it is open.
3. One that does not send is kept to try again. The application itself is already in.
4. Only whoever may read the application opens them. The sender sees names, never the papers back. The owner may remove one.
5. No license or photo ID: that is shown in person. The form asks them to cover Social Security and bank numbers.

## Verification

`0361-application-work-smoke.sql`, `an-application-is-seen-whole-and-worked.test.jsx`.
