# DR-2692: Upload reads the household budget workbook, and one approval saves it for both of us

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (on approval, the plan and the workbook's debt list are saved to the shared household record; no schema change, no change to any ledger row)
**Type:** feat
**Area:** `app/src/lib/budget-workbook.js`, `app/src/lib/budget-proposal-handoff.js`, `app/src/components/money/MoneyBudgetWorkbookCard.jsx`, `app/src/components/BooksUpload.jsx`, `app/src/components/money/MoneyHouseholdBudget.jsx`
**Sent in by:** Darrell, 2027-01-02: "can I upload this and it'll read it and explain it in numbers in the app", with the 2027 monthly budget and debt snowball workbook.
**Reserved:** `refs/heads/reserve/dr-2692` on origin.
**Pairs with:** DR-2510, DR-1996, DR-0708

## Context

The Upload card reads bank activity and sends a multi-sheet workbook to the staging review. A household budget workbook is a plan, not activity: month columns by line, sections for the household, the rental business and the practice, and a debt list. The Upload reader called it unknown and asked a question; the staging review did not know its layout. DR-2510 put the six answers on Money Overview, but its planned amounts could only come from the staged bank workbook or be typed.

## What was measured

The real file was read with the new reader in the build sandbox: the layout is recognised by its twelve month headings; every line, section and debt is read from the file's cells; the debt opening total and regular payments equal the file's own totals. Three lines are unclear and are left out until chosen. Nothing from the file is in the repository; the tests use invented figures.

## Decision

1. Upload recognises a household budget workbook and reads it on the device. Other workbooks go the way they went before.
2. The read is a proposal held on the device. Nothing is saved until Money Overview shows it and one button approves it.
3. Planned amounts per month come from the file's cells. Household income, necessities, things we could live without and giving are suggested only where the line is clear; an unclear line stays out of the totals, with its amount named, until a choice is made.
4. The rental business and the practice stay apart, never household income or spending. Money they hand the household counts once, when it arrives as a matched transfer.
5. A loan or card payment is a necessity, shown as "of which", never added twice. The workbook's debt list is kept as its own estimates beside the debt the records prove, and is not added to it.
6. Savings stays "not set": the file has no savings plan. A month that already has the household's own plan is not changed.

## Impact

Both users read the same plan after the approval. Bank rows, accounts and debts in the ledger are untouched. No figure is invented; nothing is deleted. If the file cannot be read in 20 seconds it takes the path it had.

## Verification

`budget-workbook.test.js` (9) and `budget-workbook-flow.test.jsx` (3) with the existing household-budget and upload tests, all on invented figures; eslint, format, record-length, legibility and table guards clean.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the Upload card and Money Overview on the phone | the notice and card use the existing layout and 36px targets | open: not walked on a phone; re-review: 2027-01-09 |
| Every person: Darrell and Christina | the approval writes the one household plan | open: not walked signed in as each; re-review: 2027-01-09 |
| Not in the app yet: a savings plan, and business-to-household amounts | the file has neither; savings is "not set" | open: Darrell sets them; re-review: 2027-01-31 |
| What was already there: the staging review, bank upload, Safe to Spend | untouched; other workbooks take their old path | closed |
| What could be lost: the proposal if the browser data is cleared before approval | upload the file again | closed |
| Every road in: the file, typed plans, the staged bank workbook | each writes the same plan record | closed |
| When it fails: an unreadable file, an unclear line, no debt sheet | the old path, left out and named, "none" | closed |
| Who watches it: every release | two test files run in CI on every change | closed |
| Signed in as them: the live shared record | not tested here, the build has no route to it | open: two real sign-ins; re-review: 2027-01-09 |
