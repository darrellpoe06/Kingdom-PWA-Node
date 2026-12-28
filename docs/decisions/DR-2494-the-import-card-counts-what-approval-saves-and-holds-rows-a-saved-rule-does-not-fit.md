# DR-2494: The import card counts what approval saves, and holds rows a saved rule does not fit

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B (changes which rows an approval writes to the books; nothing is written without the person's tap)
**Type:** fix
**Area:** `app/src/lib/intake-row-review.js`, `app/src/lib/books-intake-pipeline.js`, `app/src/components/BooksUpload.jsx`
**Sent in by:** Darrell, 2026-12-28: the top summary said 190 new and 11 already saved while the button said 201 new; asked whether approval would include duplicates or unselected rows, and that rows needing review stay out until resolved.
**Reserved:** `refs/heads/reserve/dr-2494` on origin.
**Pairs with:** DR-0709, DR-1980

## Context

A bank download is reviewed row by row before Approve. The card's counts came from `rowStatuses`, which matched each row to the planner's kept rows by a key built from the full description. The planner keeps the first 200 characters of a description. Chase pads the merchant to a fixed width, so 11 rows in the 201-row Chase 7206 export have descriptions over 200 characters. Their keys never matched, so the card called them "already in the books" while the button, which counts the planned rows, said 201.

## What was measured

The real export (201 rows, nothing saved yet) through the real pipeline: the plan had 201 rows and 0 duplicates, and the card showed 190 new and 11 already saved. The label was wrong, and so was the approval: those 11 rows had a disabled checkbox and were skipped by "Add all" / "Add none", so after "Add none" an approval still wrote 11 rows. Separately, a saved rule that labels an income kind (Salary, Rental income) was applied to any row with the same payee words, including an outgoing amount and a deposit that names no payer; the reader's own transfer label with a conflicting saved rule was flagged but still added.

## Decision

1. The status key reads a description the way the planner keeps it (first 200 characters, trimmed, lowercase), so every planned row has exactly one status and the counts, the button and the rows written agree.
2. A saved rule's Salary or Rental income is not applied to an outgoing amount or to a generic deposit (remote or mobile deposit with no payer named). The row, and any row where a saved rule conflicts with the reader's transfer or debt-payment label, is held: not added until the person chooses a category or ticks it. "Add all" does not resolve it. A held row shows the reason and that the rule is unchanged.
3. Saved rules, existing records, balances and the checkpoint rule are not changed. Uncategorized rows stay addable as Other, as before.

## Impact

Fewer surprises at approval: the number on the button is the number written. A row a saved rule cannot fit is held instead of being filed as income.

## Verification

`money-import-approval-counts.test.js` (9 tests, real `intakeFiles`, `decideRows`, `commitDoc`): a first import counts all 25 rows new and writes 25; an import with rows already saved counts and writes only the new ones; Add none writes 0; ticked rows only; re-importing the same file adds 0 and a second tap adds 0; held rows are not written, Add all leaves them held, a chosen category or a tick releases them, and the rules map is unchanged; rows on or before a verified checkpoint do not move the balance and rows after it do, and an export writes no checkpoint. Six of them fail when the key fix is removed. The real 201-row export now shows 201 new, 0 already saved, and Add none writes 0.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| "Already in the books" count | wrongly counted 11 long-description rows | closed: key matches the planner |
| Unselectable rows written by "Add none" | 11 rows | closed |
| Saved Salary rule on outgoing or generic deposit | applied silently | closed: held, rule untouched |
| Uncategorized rows (127 of 201 in the real file) | added as Other | open: unchanged on purpose, they do not change how money is counted. `re-review: 2027-01-31` |
| The saved rule itself (too broad a payee key) | stays as saved | open: not edited without approval; the card names it per row. `re-review: 2027-01-31` |
| Posted-to-pending matching for bank downloads | only for screenshots | open: not added in this fix. `re-review: 2027-01-31` |
| Every surface: the card, its button and what is written | one status per row, read by all three | closed |
| Every person: a second person who approves | not looked at in this record | open: check it. `re-review: 2026-12-31` |
| Not in the app yet: a first import with nothing saved | tested: 25 new, 25 written | closed |
| What was already there: saved rules, records, balances | unchanged | closed |
| What could be lost: a held row nobody comes back to | it stays on the card with its reason; whether it is still there after the card is closed was not looked at | open: check it. `re-review: 2026-12-31` |
| Every road in: screenshots | keep their own matching, as the last row says | closed |
| When it fails: a rule does not fit | the row is held and says why | closed |
| Who watches it | the test, on every release | closed |
