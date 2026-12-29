# DR-2511 — The Academy's launch set, access, refunds and its own email check

- **Status:** Accepted
- **Date:** 2026-12-29
- **Declared by:** Darrell: "I approve the proposed pricing and launching with the five courses, Complete Academy
  bundle, digital book and workbook. We can introduce the printed book, audiobook and video courses later." "I approve
  course access for as long as the Academy operates. I am comfortable with a 14-day refund policy, but please establish
  appropriate conditions for downloaded products and substantially completed courses." "For now, limit the new email
  verification requirements to Poe Properties Academy. I do not want to disrupt the other existing portals."
- **Extends:** DR-2469, DR-2474, DR-2479

## Context

Sign-in for every door accepts an address without proof. The owner wants proof asked for the Academy only. A refund
rule that turns on downloads needs a record of them, and there was none.

## Decision

1. **Launch set.** The printed book, audiobook and collection keep their prices and are marked `later`: not shown, not
   orderable in the app, and off sale in the database.
2. **Access and refunds.** Access lasts as long as the Academy operates; refunds within 14 days. A course is
   substantially completed when more than half its lessons are marked complete or its certificate is issued. A
   downloaded file is not refunded unless faulty and not replaceable. The Complete Academy refunds the price less the
   separate price of what was used. The wording stays marked as a draft until the owner approves it.
3. **The wording is applied by a person.** The administrator presses Refund check beside an order and refunds in
   Square. A full refund ends access by itself; a part refund does not.
4. **Downloads are recorded first.** `academy_record_download` writes the record, and storage opens a product file only
   to a person who has one.
5. **The Academy's own email check** (`/api/academy-verify-email`): a signed link, 48 hours, one every two minutes.
   Checkout refuses a student whose proved address is not their sign-in address. The server alone writes it. The
   sitewide sign-in settings are not changed.
6. Migration 0444 also pairs one run-together table in chapter 3 back into rows, from the lesson's own sentences.

## Gaps

| Should | Is | Close |
| --- | --- | --- |
| Every buyer's address is proved | proved before a first purchase | closed |
| The link arrives | no sender password yet, so it cannot be sent and no one can buy | open: owner saves `SMTP_APP_PASSWORD`. re-review: before launch |
| A download record means the file was received | it means the link was asked for | closed: the terms allow a faulty file to be replaced |
| A part refund removes only that part | access stays | open: rare, handled by the owner. re-review: 2027-01-31 |
| Refund conditions are in force | marked draft | open: owner approval. re-review: before launch |

## Impact

Academy tables, the Academy's product file rule and one lesson. No other door's sign-in, permissions or rows change.
