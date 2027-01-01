# DR-2662: The 5th is the last day to pay rent, and the late fee is its own line

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0502, the rent page, the lease)
- **Type:** feature
**Area:** `app/src/modules/properties/RentBill.jsx`, `rent-bill.js`, `RentPay.jsx`, `lease-template.js`
**Asked for by:** Darrell, 2027-01-01, 3:39 and 3:43 PM
**Pairs with:** DR-2656 (the day rent is due, and the calendar), DR-2276 (every fee on page one of the lease), DR-0899 (I’m paying)

## Context

"The latest day anyone can pay rent is on the 5th. After that, there’s a late fee. Late fee is 10% of the rent, and that’s also something that should be obviously itemized and broken down." Then: "they are to make tenants not want to miss the date to pay."

## What was measured

The lease printed 10% of the rent and no last day. No screen had a late fee at all: the tenant’s page showed the rent, what was recorded and what was left. Illinois Public Act 104-0479, in force today, sets no late-fee amount; a fee left off page one of a new lease is not owed (Gould Ratner’s reading of the act).

## Decision

1. **One bill, worked out in one place** (`rent_bill`): rent, late fee with its arithmetic, paid, total owed. The tenant and the owner read the same lines.
2. **The cost of waiting is said before the day,** in dollars, and the 5th is on the calendar until the rent is in.
3. **A tenant is shown the fee once the owner has said that lease has it,** for one home or for all at once. Until then only we see it. No month before that, or before January 2027, is charged.
4. **The fee is on the bill, never in the payments.** Nothing is charged to anybody by itself, and nobody is messaged. The owner may forgive any month and put it back.
5. **All the rent by the 5th is in time; part of it is not.** The day the money came is what counts.
6. A city’s lower limit holds where a home stands in one. Our lease now names the 5th and the fee on page one.

## Impact

A tenant sees the date and the price of missing it. Darrell sees who is late and what is owed without working it out.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Rent tab, the payment box, the lease, the calendar | done |
| Every person | Owner, whoever confirms rent, tenant; nobody else | done |
| Not in the app yet | The fee in the books when it is paid, apart from rent | open; re-review: 2027-01-08 |
| Not in the app yet | A word to the tenant on the 3rd, off until the owner turns it on | open; re-review: 2027-01-05 |
| What was already there | The rent day, payments, promises, pay-here | kept |
| What could be lost | Nothing: a payment stays what was paid | done |
| Every road in | The Rent tab, the calendar | done |
| When it fails | It says the bill did not come, with Try again | done |
| Who watches it | `0502-the-fifth-is-the-last-day-smoke.sql`, `the-fifth-is-the-last-day.test.jsx` | done |
| Signed in as them | A real home’s January bill, on his account | open; re-review: 2027-01-02 |

## Verification

The smoke signs in as the owner, two tenants, another landlord and nobody; it caught a stranger being able to read a bill before this shipped.
