# DR-2496: The upload card shows what came in and what went out

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** A (a read-only view; nothing is written or changed)
**Type:** feat
**Area:** `app/src/lib/books-activity-summary.js`, `app/src/components/BooksUpload.jsx`
**Sent in by:** Darrell, 2026-12-28: upload a bank spreadsheet and see, inside the app, what came in, what went out and the totals, so the family can see what is going on.
**Reserved:** `refs/heads/reserve/dr-2496` on origin.
**Pairs with:** DR-0709, DR-2494

## Context

The upload card for a bank download showed row-by-row approval statuses, but no plain answer to "what came in and what went out". That answer needed no budget, debt, rental or recurring-bill setup, and no approval.

## What was measured

A real bank-download export of the household's checking account, read through the real upload pipeline, gave the same money in, money out, net, transfer count and last-supplied-balance date as an independent read of the spreadsheet, row for row. The figures themselves stay out of the repository (private data).

## Decision

1. A bank download's card opens with a read-only "What came in and what went out" block: totals (money in, money out, net), regular activity and transfers apart, then every row with date, the bank's original description, money in, money out and the bank's running balance.
2. Transfers are only rows the bank words as an online transfer to or from an account. Zelle, PayPal, cash apps and deposits stay under regular activity as the bank wrote them. Nothing is labeled income or spending, and no deposit's purpose is guessed.
3. A blank balance is shown as "not supplied", never as pending. The last supplied balance carries its own date and says it is not today's available balance.
4. The block reads the rows already read from the upload. It saves nothing and does not change approval, categories, balances or records.

## Impact

Anyone who opens Upload sees the numbers at once, before and after approval. No schema, storage or record change.

## Verification

`books-activity-view.test.jsx` (5 tests): totals and the split add up to the whole; only the bank's online transfer wording is a transfer; blank balances stay unknown and the last balance keeps its date, in newest-first and oldest-first files; the real upload card renders the totals, all rows, "not supplied" and the dated balance, and writes nothing. The existing upload and row-review suites pass.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| In-app view of in, out and totals | none | closed |
| Own-account transfers worded differently by another bank | not recognised | open: only the "Online Transfer to/from" wording is read as a transfer; others stay regular, never guessed. `re-review: 2027-01-31` |
| A view after the file is approved and later reopened | shown from the kept upload | open: not a separate saved Money page. `re-review: 2027-01-31` |
| Every surface: the upload card | the real card is tested; any other place that shows an upload was not looked at | open: check it. `re-review: 2026-12-31` |
| Every person: whoever may open Upload | no new road in; it reads rows already on the card | closed |
| Not in the app yet: a household with nothing set up | works with no budget, debts, rentals or bills | closed |
| What was already there: approval, categories, balances | unchanged, and tested to write nothing | closed |
| What could be lost | nothing; it is read only | closed |
| Every road in: a picture of a statement | the block is for a bank download | open: decide whether a picture gets it. `re-review: 2026-12-31` |
| When it fails: a balance is missing | it says "not supplied" | closed |
| Who watches it | the test, on every release | closed |
