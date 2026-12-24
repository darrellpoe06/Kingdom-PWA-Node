# DR-2321 — Rent can be paid in the app, every step is kept, and each way to pay is written by its own name

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-0230 (live payments), DR-1432 (the one key), DR-0899 (rent reported the way it is paid), DR-2317 (worker pay)

## Context

Darrell: "cash app and other apps work however we want that to be documented." "Can we process the different options through the app?!!!!!!" "API... etc can we keep records of the process etc?!!!!" "Or whatever works..." And that it is "built for now and perpetually into the future".

## What was measured

- The app wrote down rent and sent the tenant to Cash App or Venmo. No payment ran through it, so a person had to confirm each one.
- The connection to Stripe is built for the store (DR-1432) and waits on one key. The live site answered `processors: []` on 2026-12-24.
- Stripe's page takes card, bank account, Cash App Pay, Apple Pay and Google Pay. Zelle has no way for a website to take it; it can only be written down. Venmo and PayPal need a PayPal account of their own.
- Worker pay had one line for every app. Whether an app sent it as a business payment decides who reports it, and that was not asked.

## Impact

Rent that arrived waited on somebody noticing, and there was no record of a payment that failed, was late to land, or went back.

## Decision

1. **Pay here** (0382): a button on the tenant's Rent page. Stripe's page takes the money; no card or bank number reaches us.
2. **It is what it is (DR-2320).** Opening the page is not paying. A bank payment on its way is not paid. Rent is written only when the whole amount landed, once, by itself.
3. **Every step is kept as the payment company said it:** opened, on its way, paid, a different amount, failed, sent back, disputed, with the way, the fee and the receipt number. Nobody changes or removes one, us included. The tenant sees theirs; the family sees the home's; either saves a copy.
4. **Only a signed word counts.** An unsigned message writes nothing; the same message twice is one step.
5. **Brakes:** the owner's switch, off until turned on; the key only the owner installs; a test key says Practice and never becomes rent; twelve tries an hour. Another landlord's rent never goes through the family's account.
6. **Every other way stays,** and more are named: money order, PayPal, Apple Cash, housing assistance, another way with a note.
7. **Worker pay names each app,** asks "to them as a person, or as a business payment?", and keeps its number. Until it is answered it counts as ours to report.
8. **Built to last:** one place names the ways (`rent-pay.js`, `worker-year.js`), the yearly tax limit is one table that says when a year has not been checked, and a new processor is another `provider` on the same record.

## Verification

- `0382-rent-paid-here-smoke.sql`; `rent-is-paid-here-and-every-step-is-kept.test.jsx`.
- Not proven: a real page and a real payment. That needs the key. First a practice payment end to end, then real money by the typed word (DR-1432). Fees and who carries them are the family's choice; nothing is added to a tenant's rent. Re-review 2027-01-11.
