# DR-2510: One monthly household budget answers the six questions for both of us

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B (the household's plan and choices are saved to the shared household record; no schema change, no change to any ledger row)
**Type:** feat
**Area:** `app/src/lib/household-budget.js`, `app/src/lib/household-budget-proposal.js`, `app/src/components/money/MoneyHouseholdBudget.jsx`, `app/src/components/money/MoneyOverview.jsx`
**Sent in by:** Darrell and Christina, 2026-12-28: a basic shared household budget on Money Overview, one month at a time, visible when either signs in, answering six questions. The in-Upload report did not meet that goal.
**Reserved:** `refs/heads/reserve/dr-2510` on origin.
**Pairs with:** DR-0708, DR-1280, DR-1996, DR-2496

## Context

Money Overview opened on Safe to Spend, a forward cash walk. It never said what came in, what the household spent on needs and on wants, what it saved, gave and owes in a month. The pieces existed: the ledger, accounts and entities, the learned category rules (`data.categoryRules`), balance checkpoints, derived debts, the ledger editor that remembers a payee's category, and the family snapshot row (`family_snapshots`, one row per household, row-level security by household membership, written by the app on every signed-in device).

## What was measured

Read before any code: the snapshot policy `snapshot_member_read/insert/update/delete` lets a member of the household read and write its one row, and `moneyPlan` is not a table-synced, private or photo key, so `moneyPlan.budget` is carried (`household-budget-shared.test.js`: it is in the payload; ledger rows and private notes are not). The staged workbook already holds projected rows by budget month and entity. No new table or record kind was needed.

## Decision

1. Money Overview opens with **our household, one month**: came in, necessities, things we could live without, saved, given, and debt owed (with its as-of date), each amount a button that opens the rows behind it and where each came from.
2. Only accounts of a personal or joint entity are the household. Business accounts, accounts marked not-household, and money held for others never enter. Business money that moves to the household is shown as its own line, counted once.
3. A transfer is never income or spending. A transfer into a savings account is a savings contribution counted once from the savings side; one out is a withdrawal; net savings is the difference. The reserve goal is shown as a goal, never as savings.
4. Giving has its own line. A debt payment is a necessity, shown as "of which", never added again. Debt owed is a separate balance sheet; business debts are kept apart.
5. A row nobody classified is listed as unclassified and left out of the six answers. Only a rule the household approved is applied; the built-in guesses are not re-run. One choice on a payee is remembered through the existing ledger editor.
6. Planned amounts are the household's own, saved in `data.moneyPlan.budget`; with none set the plan says "not set". One approval writes the plan proposed from the staged workbook's Personal rows (tentative, business rows never used, unclear rows counted and left out, savings left unset).
7. Anything unclassified, unmatched, uncovered or with an outdated balance puts INCOMPLETE on the month with the reasons.

## Impact

Both users read the same plan and the same books on signing in. The ledger is untouched; no figure is invented; nothing is deleted. The Safe to Spend card and every other Money screen are unchanged and stay below.

## Verification

`household-budget.test.js` (21), `household-budget-screen.test.jsx` (6), `household-budget-proposal.test.js` (4), `household-budget-approval.test.jsx` (1), `household-budget-shared.test.js` (3), all on invented data. The existing Money Overview render suite still passes. Not tested here: signing in as two real accounts against the live household record; the build has no route to it. That check is two taps on the live app and is listed below.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Money Overview on the phone and the wide screen | the section is first on Overview and reads on the existing layout | open: the layout probe on a phone width is not yet read; re-review: 2027-01-05 |
| Every person: Darrell and Christina | the same household record, the same plan | open: not walked signed in as each; re-review: 2027-01-05 |
| Not in the app yet: a savings account that is not set up in the books | its transfers are listed as unmatched, never counted | open: add the account, then they count; re-review: 2027-01-31 |
| What was already there: Safe to Spend, bills, debts, Upload, the ledger | untouched, below the new section | closed |
| What could be lost: the plan if two people save at once | the snapshot is last write wins; the plan is small and shown after saving | open: a merge per month; re-review: 2027-01-31 |
| Every road in: workbook rows, bank uploads, typed entries | all read the same way from the ledger | closed |
| When it fails: no savings account, no plan, no staged workbook, no debts | each says "not set" or "none", never zero | closed |
| Who watches it: every release | five test files run in CI on every change | closed |
| Savings plan from the workbook | the workbook has none; stays "not set" | open: Darrell sets one; re-review: 2027-01-31 |
| Signed in as them: the live shared record | not tested here, the build has no route to it | open: two real sign-ins on the live app; re-review: 2027-01-05 |
