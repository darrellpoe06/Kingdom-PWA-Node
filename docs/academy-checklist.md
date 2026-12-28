# Poe Properties Academy: development checklist

Updated 2026-12-28. "Built" means the code is merged and tested with stand-ins. "Proven live" means it was run on the
real site with real content.

| Area | State | Content loaded | Proven live |
| --- | --- | --- | --- |
| Accounts | Built; registration closed | none needed | No |
| Administration | Built: students, access, certificates, lessons, files, quizzes, products, orders, sales | none | No |
| Manuscript in the five courses | Import built; private file of 190 lessons ready | Waiting: owner loads it | No |
| Lesson reader, progress, notes, bookmarks, read-aloud | Built | waiting on lessons | No |
| Quizzes and certificates | Built; quiz loader | 130 questions drafted, waiting on the owner's review | No |
| Interactive worksheets | Built: printed blanks become boxes | arrives with lessons | No |
| Audio and video | Player and upload built | no recordings exist | No |
| Bookstore | Built: digital, audio, workbook, printed, collection | no download files | No |
| Square checkout, enrollment, refunds | Built; sandbox connected, live site answers test mode | no purchase made yet | Partly |
| Emails | Order confirmation and shipping note built; sign-in mail waiting on its password | waiting on mail secrets | No |
| Policies | Drafts, marked not in force | | No |
| Free previews and sample lesson | Free lessons listed once marked; readiness assessments not written | no lesson marked | No |
| Launch banner | Built, preview at /academy/banner; not on the homepage | artwork supplied | No |

## Phase 3 enhancements

- Advanced mortgage calculator, with Karl's Mortgage Calculator as the reference (owner's preference, 2026-12-28).

## Needed from the owner

- Load the private lesson file on the administration page.
- Square sandbox access token, saved as the repository Actions secret `ACADEMY_SQUARE_SANDBOX_TOKEN` (never in a file
  or in chat). The "Academy — connect Square sandbox" workflow does the rest (DR-2472).
- A Google App Password for the sender address, saved as the repository secret `SMTP_APP_PASSWORD`; without it no
  verification or reset email is sent.
- For order email: repository secrets `ACADEMY_MAIL_ADDRESS` and `ACADEMY_MAIL_APP_PASSWORD` (a separate Academy
  Gmail account is recommended), then run the Square connector again (DR-2479).
- Read the drafted quizzes, then load them on the administration page (DR-2480). Mark the free lessons there.
- Supply the end of chapter 22: the manuscript file stops mid-sentence.
- The digital book, workbook and audiobook files; any recordings (no paid voice or video service without approval).
- Shipping charge and time, refund terms, access length, sales tax, and approval of the policy drafts.
- Approval of live payments, public registration and launch.
