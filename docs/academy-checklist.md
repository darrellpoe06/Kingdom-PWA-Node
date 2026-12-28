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

## Whole-journey proof on a private copy (2026-12-28)

**What:** `scripts/e2e/academy-stack.sh` starts a throwaway copy of the server (the database, sign-in, storage and data
services at the NAS's versions, plus a mail catcher). `scripts/e2e/academy-journey.mjs` drives a real browser through it:
load the book, register, confirm by email, reset a password, buy, be refused, download, ship, learn, take quizzes, earn a
certificate, refund. **Result:** 83 of 83 checks with the owner's private files. **Not proven by it:** Square's real
sandbox (an in-memory stand-in answered), the live site, live email, and the launch build (the one launch switch is
turned on in a test-only copy of the page).

```
scripts/e2e/academy-stack.sh up <scratch dir>
cd app && VITE_SUPABASE_URL=... VITE_SUPABASE_ANON_KEY=... npx vite build --config vite.academy-e2e.config.js --outDir <dist>
node scripts/e2e/academy-journey.mjs --stack <scratch dir> --dist <dist>
```

**Changed, and why:**

- **One-step book loader** (`admin.js` `loadBook`): choose the lesson and quiz files together; lessons load and publish,
  quizzes publish, and all five courses appear on the owner's own page. It was two boxes, five publish buttons and a grant.
- **Corrected files:** an entry may name the text it replaces (`was`, a SHA-256). Only that exact text is replaced, so a
  lesson or quiz edited by hand is never overwritten.
- **Tables** in a lesson render as tables with a box in each blank cell; the book's tables had been run together.
- **Chapter calculators** and **Previous/Next** links on each lesson.
- **One launch switch** (`launch.js`, `LAUNCHED = false`) replaces separate preview wording and registration flags.

## Phase 3 enhancements

- Advanced mortgage calculator, with Karl's Mortgage Calculator as the reference (owner's preference, 2026-12-28).

## Needed from the owner

- On the administration page, choose the private lesson and quiz files together in "Load the whole book".
- Square sandbox access token, saved as the repository Actions secret `ACADEMY_SQUARE_SANDBOX_TOKEN` (never in a file
  or in chat). The "Academy — connect Square sandbox" workflow does the rest (DR-2472).
- A Google App Password for the sender address, saved as the repository secret `SMTP_APP_PASSWORD`; without it no
  verification or reset email is sent.
- For order email: repository secrets `ACADEMY_MAIL_ADDRESS` and `ACADEMY_MAIL_APP_PASSWORD` (a separate Academy
  Gmail account is recommended), then run the Square connector again (DR-2479).
- Mark the free lessons on the administration page.
- Supply the end of chapter 22: the manuscript file stops mid-sentence.
- The digital book, workbook and audiobook files; any recordings (no paid voice or video service without approval).
- Shipping charge and time, refund terms, access length, sales tax, and approval of the policy drafts.
- Approval of live payments, public registration and launch.
