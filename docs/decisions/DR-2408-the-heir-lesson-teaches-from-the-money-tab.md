# DR-2408 — The heir lesson teaches from the Money tab, and no screen says Books

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (08:14 and 08:15 CT)
- **Extends:** DR-0252, DR-0094, DR-0112; closes the re-review of DR-1157

## Context

On "Read before you rule": "This should be about the new Money tab too... maybe introduces PoeTech Family Operating System? Just as a potential option for stewardship... is this lesson still aligned with the process we built to help them teach their children using our systems?" And: "Used to be called Books tab... DRs..."

## What was measured

- True still: the Successor seat sees everything and changes nothing, held by the database (0082). A parent decides what each child sees (DR-0094).
- Out of date: "the family books" and "the read-only Successor view". The tab has been Money since DR-1157, and no view carries the second name. It also cited DR-0111 for DR-0252.
- 39 lines on 17 screens and records, and five more sentences, still sent people to Books. DR-1157 set 2026-11-04 to look again, and nobody did.
- A child signed in alone has no money page yet. The parent turns it on and they go through it together.

## Impact

Families teaching heirs, in both apps, and anyone sent to a tab by its old name.

## Decision

1. Lesson two walks Money as it is: Overview, Safe to spend now, Every line and how this was figured, then Accounts, Transactions or Bills. It says it used to be Books.
2. It gives a parent the two real ways: sit beside the child in Money, or turn on See family finances and choose the teaching view or the real books.
3. It names the PoeTech Family Operating System as one option, never required, at every age. A notebook or a bank statement teaches the same. He asked for that name here, so the church app's rule against saying PoeTech gives way in this lesson alone.
4. Lessons three and five point to Goals, Debt Freedom and Plan. No verse changed and nothing was cut.
5. Every screen that said Books → a place says Money → where that place is now. The id stays `books`.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A child's own signed-in money page | agent | open: `child-home.js` is written and no screen draws it; needs the grant-gated read; re-review: 2027-01-09 |

## Verification

`the-money-tab-keeps-one-name.test.js` (caught the old sentence when planted), `succession-class.test.js`.
