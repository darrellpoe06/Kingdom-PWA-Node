# DR-2703: The Add button's count is the same count the summary shows

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A (a label on an existing button; what the save writes is unchanged)
**Type:** fix
**Area:** `app/src/components/BooksUpload.jsx`
**Sent in by:** Darrell and Christina, 2027-01-02: a bank download card read "190 of 201 rows will be added" above a button reading "ADD TO THE BOOKS (201 NEW)".
**Reserved:** `refs/heads/reserve/dr-2703` on origin.
**Pairs with:** DR-2492, DR-2494, DR-2692

## Context

An upload card read before the row-count fix keeps its stored row list, which still holds every row including the ones already in the books. The summary counts the stored row statuses; the button counted the row list. The two disagreed on the same card.

## What was measured

Current code read the same bank download against the ledger: a fresh card's row list equals its new count (190 of 201 with 11 already saved). Only a card stored before the fix disagrees. The save re-checks the saved records at the moment of the tap and skips rows already there, so the disagreement was in the label, not in what is written.

## Decision

The button counts rows still marked new, the same count as the summary. Rows already saved or left out are not counted. Without stored statuses it falls back to the row list.

## Impact

The label can no longer disagree with the summary on an older card. Nothing is written differently; a second tap still adds nothing.

## Verification

`books-upload-add-count.test.js` (3): a 201-row list with 190 new and 11 saved reads 190; left-out rows are not counted; no statuses falls back to the list. Lint and format clean.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the Upload card on the phone | same button, new number | open: read on the phone; re-review: 2027-01-09 |
| Every person: Darrell and Christina | the same card for both | closed |
| Not in the app yet: none | the card already existed | closed |
| What was already there: the save, the duplicate check, the summary | untouched | closed |
| What could be lost: rows | the save is unchanged; nothing is written differently | closed |
| Every road in: screenshot, spreadsheet, statement | all use this button | closed |
| When it fails: no stored statuses | falls back to the row list | closed |
| Who watches it: every release | one test file runs in CI | closed |
| Signed in as them: the live card | not tested here, the build has no route to it | open: one look on the phone; re-review: 2027-01-09 |
