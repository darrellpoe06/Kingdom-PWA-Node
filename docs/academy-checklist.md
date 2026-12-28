# Poe Properties Academy: development checklist

Updated 2026-12-28. Order follows the Phase 2 brief.

## Completed
- Design preview at /academy/, stewards only (DR-2444)
- Database walls, roles, private media bucket, draft catalog (DR-2456, migration 0419)

## In progress
- Accounts: register, sign in, password recovery and profile pages are built; registration is closed until launch
- Email verification and recovery: waiting on a mail password for the sign-in server (below)
- Walk the main app as a signed-in Academy student; review functions any signed-in account can call
- Lesson reader and student dashboard are built (progress, resume, notes, audio/video with captions); no lesson content is loaded yet, and it has not been walked against the live server
- Quizzes, completion certificates with public verification, bookmarks and read-aloud are built; no quiz questions are loaded (they must come from the manuscript)
- Administration screen is built (students, give or remove access, certificates, lessons, files, quizzes); it shows paid orders and course sales; prices and email are not on it yet
- Square checkout for courses and the bundle is built and closed: automatic enrollment and full refunds; no sandbox purchase has been run
- The 13 calculators and planners work and can save a signed-in person’s figures; review their starting values before launch

## Remaining
- Loading lesson text, quizzes and recordings from the manuscript
- Physical and digital bookstore
- Sales tax, promo codes, chargebacks, and posting sales to the business books
- Emails with consent and unsubscribe
- Interactive worksheets
- Policy pages (drafts), full testing, launch banner (not activated)

## Needed from the owner
- A Google App Password for the sender address, saved as the repository secret SMTP_APP_PASSWORD (never in chat); without it no verification or reset email is sent
- Square sandbox settings, entered in Cloudflare as secrets on the site's Pages project (never in this repository or in chat):
  `ACADEMY_SQUARE_ACCESS_TOKEN` (sandbox access token), `ACADEMY_SQUARE_LOCATION_ID` (sandbox location),
  `ACADEMY_SQUARE_WEBHOOK_SIGNATURE_KEY`, `ACADEMY_SQUARE_WEBHOOK_URL` = `https://poetech.us/api/academy-square-webhook`,
  `ACADEMY_SQUARE_ENV` = `sandbox`, `ACADEMY_CHECKOUT` = `test`. The signature key comes from a sandbox webhook
  subscription at that address for `payment.created`, `payment.updated`, `refund.created`, `refund.updated`.
  The site must be redeployed after they are entered.
- Approval of final policies, live payments and public launch
- Recorded audio and video (none exists yet), and approval before any paid voice or video service
