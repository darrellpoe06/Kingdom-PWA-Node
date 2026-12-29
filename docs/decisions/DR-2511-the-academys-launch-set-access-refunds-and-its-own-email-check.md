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

## What was measured

- The sitewide sign-in settings accept an address without proof (`MAILER_AUTOCONFIRM` true).
- No record of a download existed: the file's address was made as soon as the dashboard opened.
- The live database, read 2026-12-29: 190 lessons and 26 quizzes published; eleven products priced, none on sale.
- On a private copy with Square's sandbox the whole journey passed, 94 of 94 checks, including the proof link, the
  refused purchase before it, the refused file before a record, and the refund check.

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

## Impact

Academy tables, the Academy's product file rule and one lesson. No other door's sign-in, permissions or rows change.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the Academy's account, enrolment, terms, dashboard and administration pages | changed together | closed |
| Every person: visitor, student, buyer, administrator | each walked on the private copy | closed |
| Not in the app yet: no sender password, so no proof link can be sent and no one can buy | owner saves `SMTP_APP_PASSWORD` | open: before launch; re-review: 2026-12-30 |
| What was already there: held-back products keep their prices and their server path | proved through the server | closed |
| What could be lost: a buyer's access on a part refund is kept | handled by the owner | open: rare; re-review: 2027-01-31 |
| Every road in: page, direct request, storage address | the server and the database refuse each | closed |
| When it fails: a proof message that will not send | the account stands and the link can be asked for again | closed |
| Who watches it: the refund terms are still marked draft | owner approves the wording | open: before launch; re-review: 2026-12-30 |
| Signed in as them: student, buyer, administrator | walked on the private copy; not yet on the live site | open: at the first live test purchase; re-review: 2026-12-30 |

## Verification

`0444-academy-launch-rules-smoke.sql`, `academy-verify-email.test.js`, `academy-refund.test.js`,
`academy-downloads.test.js`, `academy-journey.mjs`.
