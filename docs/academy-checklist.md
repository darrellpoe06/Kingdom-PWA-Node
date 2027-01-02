# Poe Properties Academy: development checklist

Updated 2026-12-29. "Built" means the code is merged and tested with stand-ins. "Proven live" means it was run on the
real site with real content.

| Area | State | Content | Proven live |
| --- | --- | --- | --- |
| Lessons | Loaded and published | 190 in five courses; 20 are still the first load, with run-together tables | Yes: counted in the live database |
| Quizzes and grading | Loaded and published | 26 quizzes, 130 questions, each with an answer (one half-made draft, unseen) | Counted; graded on a private copy |
| Accounts | Built; registration closed | none needed | No |
| Administration | Built | | Owner loaded the book |
| Reader, progress, notes, worksheets, certificates | Built | arrives with lessons | Private copy and CI |
| Covers | Drawn, one design for each format | in the app | On merge |
| Digital book and workbook | Files made and handed to the owner | not yet uploaded | No |
| Audio and video | Player and upload built | no recordings | No |
| Square checkout, enrollment, refunds | Sandbox connected; Square's signed test event accepted | no purchase yet | Partly |
| Products and prices | Approved; launch set is eight (five courses, bundle, digital book, workbook); all off sale | no files | No |
| Sign-in and order email | Built; lane repaired | waiting on `SMTP_APP_PASSWORD` | No |
| Email proof before purchase (Academy only) | Built | needs the sender password | Private copy |
| Policies | Access and refund terms written from the owner's decisions; still marked draft | shipping waits for the printed book | No |
| Homepage banner | On the homepage behind the launch switch: shows nothing | artwork supplied | No |
| Free previews | Supported | no lesson marked | No |

Read from the live database on 2026-12-29 by the `academy` mode of `sovereign-read` (counts only).

## Launch preparation (2026-12-29)

**Changed, and why:**

- **Covers** (`art.jsx`): the placeholder became the drawn cover. Recorded in `controls-removed.json`.
- **Homepage banner** (`HomeBanner.jsx`, `PropertiesDoor.jsx`): below the portals, above the rentals, fetched and shown
  only when `LAUNCHED` is true (`academy-home-banner.test.jsx`).
- **Downloads:** the workbook was built from the lessons' own worksheets; the digital book is the manuscript with its
  cover and 18 run-together tables redrawn, same words. Both are private and are not in this repository.
- **One mail password:** the Square connector uses `SMTP_APP_PASSWORD` for order mail when no separate one is set.
- **Email lane repair** (`email-door-over-tailnet.sh`): the remote script's `read` swallowed the script's own next line,
  so verify crashed and wire would have run the password as a command. Two tests reproduce it; the live verify now
  completes. The lane also moved to the `house` runner, where the tailnet join works.

## Gaps (launch preparation)

| Where | Before | After |
| --- | --- | --- |
| Every surface | placeholder cover; no banner slot on the homepage | closed: cover drawn; banner waits for the switch |
| Every person | visitors see no change until launch | closed: banner renders nothing while the switch is off |
| Not in the app yet | book and workbook files not uploaded; no audiobook or video | open: owner uploads; audio off sale. re-review: 2027-01-15 |
| What was already there | the test pinned the broken pipe lines | closed: it now runs what the NAS receives |
| What could be lost | the author's own book file | closed: unchanged; the tables are redrawn in a copy |
| Every road in | checkout in test mode is administrators only | closed: unchanged |
| When it fails | a purchase that does not open the course | open: not yet tried live. re-review: at the first test purchase |
| Who watches it | the `academy` read counts purchases and access | closed: run after the test purchase |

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

## Launch rules (2026-12-29, DR-2511)

**Changed, and why:**

- **Launch set** (`catalog.js`): printed book, audiobook and collection are held for later, by the owner's decision.
- **Terms** (`pages.jsx`, `Enroll.jsx`): access for as long as the Academy operates; 14-day refunds with conditions.
- **Downloads** (`lms.js`, `Downloads.jsx`, 0444): recorded before the file opens. `refund.js` and the Refund check
  button on the administration page work the terms for one order.
- **Email proof** (`academy-verify-email.js`, `Account.jsx`, `academy-checkout.js`, 0444): asked by the Academy only.
- **Chapter 3 table** (0444): changed nothing on the live site, which holds the first load of 20 lessons (line counts,
  2026-12-29). The private corrected file updates all 20; it was run through the loader against the first load.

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

In this order:

1. A Google App Password for the sender address, saved as the repository secret `SMTP_APP_PASSWORD`. Without it no
   sign-in, proof or order email can be sent, so nobody can buy.
2. On the administration page: load the corrected lesson file, then add the digital book and workbook under Products.
3. One test purchase in Square's sandbox: **Next**, then **Test Payment**.
4. Approve the refund terms and privacy text.
5. Chapter 22 stops mid-sentence (page 604) and lacks its closing sections: decide the wording.
6. Live Square credentials with a linked bank account, and a decision on sales tax.
7. Final approval of payments, registration and launch.

## Production-readiness audit (2027-01-02, DR-2709)

**Read from the live system:** 190 lessons (all the first load; the corrected file replaces 20), 26 quizzes and 130
questions (the first quiz file; the corrected one changes 28), 0 free lessons, 0 product files, 8 products to sell all
off sale, no mail password, no live Square.

**Fixed:** "Enroll Now"; the Complete Academy's title; the chosen course kept through sign-up; the return from Square;
the password link; unfinished wording after launch; overlapping price text; link preview; Meta measurement (silent
until a pixel number); a lane that readies live Square with the checkout closed.

**Still needs the owner:** mail password; one admin visit (two corrected files, two product files, one free lesson);
the support address; approval of the terms; live Square keys and bank account; sales tax; Meta pixel number; final
approval.
