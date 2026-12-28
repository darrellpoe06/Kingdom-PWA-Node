# academy — Poe Properties Academy (Phase 2 in progress)

The educational division, at `/academy/`. Its own accounts, records and screens.

| File | What |
| --- | --- |
| `catalog.js` | Courses, prices, package, tools, books, questions, disclaimer. The one place they live. |
| `chapters.js` | Generated: the book's 26 chapter titles, section headings and worksheet names. No lesson prose. |
| `routes.js` | The `/academy/...` addresses. |
| `AcademyGate.jsx` | Private preview: only the two stewards in `lib/admin-allowlist.js` see the pages. |
| `AcademyApp.jsx`, `AcademyShell.jsx`, `nav.jsx` | Page switching, header, mobile menu, footer. |
| `AcademyHome.jsx`, `CoursePage.jsx`, `pages.jsx`, `blocks.jsx` | The pages. |
| `admin.js`, `AdminScreen.jsx`, `AdminLessons.jsx` | Administration: students, access, certificates, lessons, files, quizzes. |
| `AcademyBanner.jsx` | The homepage promotion. **Not placed on the homepage.** |
| `theme.js`, `art.jsx` | The look, scoped to `.pa`. |

## What is not functional yet

Live payments, book and audio sales, loaded lesson content, interactive worksheets, free previews,
email, and final privacy policy and terms.

## What the gate is, and is not

It is a view gate in a static app (the database, not the gate, protects records). Visitors see a holding page, but the page code is downloadable and
this repository is public. So nothing secret or paid may live in this module: no manuscript prose,
no lesson content, no student data.

## Students, lessons and certificates

- Accounts, sign-in and recovery: `account.js`, `Account.jsx`. Registration is closed until launch is approved.
- Courses held, lessons, progress, notes, bookmarks: `lms.js`, `Learn.jsx`. Read-aloud: `ReadAloud.jsx`.
- Checkout: `shop.js`, `Enroll.jsx`, `functions/api/academy-checkout.js`, `academy-square-webhook.js`; closed
  unless `ACADEMY_CHECKOUT` is set.
- Book import, store and downloads: `AdminStore.jsx`, `Downloads.jsx`, `LessonText.jsx` (printed blanks become
  boxes).
- Order email: `functions/_lib/academy-mail.js` and `smtp.js`. Free lessons: `FreeLessons.jsx`.
- The 13 tools: `toolmath.js`, `tooldefs.js`, `Tools.jsx`.
- Quizzes and certificates: `Assess.jsx`; grading and issue happen in the database (migration 0420).
- What a person may see is decided by row rules (migrations 0419 and 0420), attacked in CI by their smoke tests.
- Lesson text and files live only in the database and the private bucket, never in this repository.
