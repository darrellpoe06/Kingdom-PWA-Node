# DR-2474 — The book loads from a private file, downloads go to holders, and printed blanks are fillable

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell (priorities: administration, the whole manuscript in the five courses, bookstore, delivery, worksheets; Karl's Mortgage Calculator waits for Phase 3)
- **Extends:** DR-2465, DR-2469

## Context

Lessons had to be typed one at a time, nothing could deliver a digital book, and the worksheets could not be filled in.

## What was measured

- The manuscript splits into 190 lessons under its own headings; the import accepted all 190 across five courses as drafts. The file stays out of this public repository.
- The split found one wrong heading order in chapter 12, now corrected.
- Migration 0426 applied twice on Postgres 16; its smoke passed; two planted breaks (anyone lists files, anyone opens stored files) each failed it.
- The debt and net worth boxes read "2,500" as 2. Fixed, with a test.

## Decision

1. The administration page loads lessons from the owner's file, never overwrites written text, and publishes a course on one click.
2. Product files live in the private bucket and open only for a holder, directly or through a bundle.
3. Printed book and download checkout are built. Live, nothing sells unless each download it promises has a file.
4. Every printed blank in a lesson becomes a box saved to the student's own row.
5. Privacy policy and terms are drafts marked not in force.
6. An advanced mortgage calculator, with Karl's Mortgage Calculator as the reference, is a Phase 3 item.

## Impact

One new table, one new column and one added storage read rule. No existing permission changes.

## Verification after merge

Confirm migration 0426 applied, the deploy ran and site-health is green. Then the owner loads the lesson file.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Lessons not yet loaded on the live server; layout of worksheet tables not reviewed on screen | owner | open: load the file and read a chapter; re-review: 2027-01-11 |
| No download files, audio or video exist yet | owner | open: supply them; re-review: 2027-01-11 |
| Shipping charge and time, refunds and access length are undecided | owner | open: decide before launch; re-review: 2027-01-11 |
| Order and welcome email not built | agent | open: after the mail password exists; re-review: 2027-01-11 |
