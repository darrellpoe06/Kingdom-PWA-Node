# DR-1954: A multi-sheet workbook chosen in the Upload panel goes to the review screen, never the one-account reader

**Date:** 2026-12-16
**Status:** Accepted
**Tier:** B (real money intake; no record is written, nothing is kept)
**Type:** fix
**Area:** `app/src/lib/money-workbook-handoff.js`, `app/src/components/BooksUpload.jsx`, `app/src/components/money/MoneyChrome.jsx`, `app/src/components/money/MoneyWorkbookStaging.jsx`
**Sent in by:** Darrell, 2026-12-16: the phone showed "Upload anything financial" and asked to assign the December master CSV to one account; the workbook holds many accounts and entities; do not import the consolidated budget through a single-account parser.
**Reserved:** `refs/heads/reserve/dr-1954` on origin.
**Pairs with:** DR-1868 (workbook staging), DR-1883 (records copy), DR-0709 (the one Upload button)

## Context

The top-right Upload button opens a panel that keeps each file and reads any downloaded table as one account's activity, then asks which account it belongs to. A consolidated workbook with accounts, entities, actuals, projections and debts has no honest single answer to that question, and committing it that way would have filed every row under one account. The review-only screen (Money > Settings) existed but nothing led to it from the panel a person naturally reaches for.

## What was measured

Synthetic workbooks only; this repository is public.

| what | measured |
| --- | --- |
| Two-sheet workbook chosen in the panel | not kept, not read; a notice names its sheet count and says nothing was added |
| One-sheet .xlsx, a CSV and a PDF in the same pick | unchanged path into the existing reader |
| Unreadable .xlsx | unchanged path (the peek cannot claim it) |
| Tap "Open the workbook review" | the Money layout opens Settings; the held file is staged on arrival, on screen only |
| Staged rows | Record ID, account, entity, description, source file and row, notes verbatim; projections and deferred rows kept apart from actuals (the 32 staging tests) |

## Decision

1. Before anything is kept, the panel reads only the sheet names of each .xlsx/.xlsm. More than one sheet means the workbook is not a one-account download: it is held in memory (never stored) and the panel shows a notice with one button.
2. The button asks the Money layout to open Settings; the review screen takes the held file on arrival and stages it, so it is never chosen twice.
3. Nothing in this path writes to the books. A file that cannot be peeked stays on the path it had.

## Impact

One extra sheet-name read for spreadsheet picks (no cell data, 15 second ceiling). The panel's other behaviour is unchanged. No schema change, no migration, no financial record touched.

## Verification

`money-workbook-handoff.test.js` (5) and `money-workbook-routing.test.jsx` (3), synthetic; the existing staging (38), books-upload (15) and money-nav (12) tests still pass.
