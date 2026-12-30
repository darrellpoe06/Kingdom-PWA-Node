# DR-2317 — Worker pay and taxes: each worker, and we, get what the year's end needs

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2303 (what we paid reaches the books), DR-2316 (Every property)

## Context

Darrell: once our 1099 workers go past a certain amount, "we want it to automatically give them what they're going to need for the end of the year taxes, and the same for us", inside Poe Properties, and legal. "We want to pay taxes. Jesus told us to" (Matthew 22:21; Romans 13:6-7).

## What was measured

| Needed | Before |
| --- | --- |
| The limit for each year | In Money, right: $600 for 2025, $2,000 for 2026 |
| Pay for a job | On the job (0372), and to the books by itself |
| Pay not for one job | Nowhere in Poe Properties |
| How it was paid | Not kept, and card or app pay is not on this form |
| One total for a worker | In Money only, by matching names; the worker never saw it |
| Is the signed W-9 in hand | A paper kind, tied to no total |

The rule, read 2026-12-24 at the source: IRS Instructions for Forms 1099-MISC and 1099-NEC (Rev. December 2026); IRS.gov/IRIS; Illinois Department of Revenue Publication 110.

## Impact

A worker found out what they were paid by asking us. We found out who needed a form by remembering.

## Decision

1. **The worker's page shows it without being asked for:** every payment, the total, the W-9 we need, whether a form is coming and by what day, and a copy to keep. It appears with the first payment, not the 2,000th dollar.
2. **Under the limit it is still income.** The page says so. The limit decides our form, not their tax.
3. **The owner's page is a tab of Every property:** each worker, the total against the limit, what is left to do in order, the due day, and one file for the tax preparer.
4. **One person is one total:** by account, and by the same name before they had one. Card and business-app pay is shown and not counted; that company reports it.
5. **Pay not for a job is written there, and takes the job's road to the books** (0378). In the books, it is corrected there.
6. **No tax number, ever.** No column, field or message holds one. The W-9 is paper, handed over in person.
7. **The app does not file with the IRS** and does not decide who is an employee. It says where each is done.
8. The limit lives once, in `worker-classification.js`. A year not published there says "the last limit we have checked".

## Verification

- `0378-worker-year-smoke.sql`: owner, manager and two workers. Each reads only what is theirs; a card and last year stay out; the books take each payment once.
- `worker-pay-and-taxes.test.jsx`: both pages, both sides of the line, the weekend rule, no field for a tax number.
- Not yet proven: a real year's forms. Pay written only in Money is not in this total, and the page says so. Re-review 2027-01-11, before the February 1, 2027 due day; it also checks the 2027 limit.
