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

## The loader finishes over a slow connection (2026-12-28)

**Seen on the live site:** the first load of the book stored the lessons and 10 quizzes, then stopped with "The server
did not answer". Why that one reply was missing is not known; the server's logs were not read.

**What made one slow reply fatal:** a load was over 300 calls in a row, each given 20 seconds and never asked again,
and a stopped quiz stayed behind as a half-made draft that the question total then counted.

**Changed:** a quiz's questions and keys each save in one call (4 calls a quiz, not 12); loading calls get 60 seconds
and are tried 3 times; a half-made quiz is removed before the quiz is made again; the total counts only published
quizzes; the message says to choose both files again, and no longer says "drafts" about lessons it then published.

**Proof:** four tests that lose a reply fail on the old loader and pass now; all Academy tests pass; the whole journey
on a private copy passes 83/83 with the book (Square faked). Not proven: the next load on the live site.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface | whole-book box and quiz box stopped on one silent reply | closed: both use the same retry for quizzes |
| Every person | administrators loading content | closed: students do not run this |
| Not in the app yet | no progress count while loading | open: not needed to finish a load. re-review: 2027-01-15 |
| What was already there | published quizzes and edited lessons are kept | closed: unchanged |
| What could be lost | a draft quiz on a lesson in the file is removed | closed: only an interrupted load or create leaves one |
| Every road in | lesson box alone, quiz box, whole-book box | open: the lesson box alone keeps one try; it saves in one call. re-review: 2027-01-15 |
| When it fails | a count and "try again" | closed: says to choose both files again |
| Who watches it | the person loading reads the message | open: no server-side record of a stopped load. re-review: 2027-01-15 |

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
