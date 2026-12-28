# DR-2467 — The Academy's thirteen tools calculate

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell (Phase 2 brief: tools and interactive worksheets with tested formulas)
- **Extends:** DR-2465

## Context

All thirteen tools listed on the Academy pages showed "In development" and calculated nothing.

## What was measured

- Loan payment checked against the standard figure for a 30-year loan (200,000 at 6 percent is 1,199.10).
- Hand-checkable figures for several tools, every tool on an empty form, and one tool rendered with saved figures.

## Decision

1. Standard arithmetic in one pure file; one form draws every tool.
2. Rules of thumb (36 percent, 70 percent, vacancy and reserves, loan-to-value) are inputs the reader can change.
3. A signed-in person may save their figures to their own row in `academy_worksheet_answers`, which admins cannot read.
4. Each tool says its figures are estimates for education.

## Impact

Thirteen pages inside the private preview. No database change.

## Verification after merge

Confirm the deploy ran on the merged commit and site-health is green.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Starting values and wording not checked against the book | owner | open: review each tool before launch; re-review: 2027-01-11 |
| The 92 worksheets are not interactive yet | agent | open: needs the worksheet questions loaded privately; re-review: 2027-01-11 |
