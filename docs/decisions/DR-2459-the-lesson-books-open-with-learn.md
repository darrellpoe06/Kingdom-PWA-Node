# DR-2459: The lesson books open with Learn, and keep their names between releases

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, at 12:09 PM CT: the app must be quick from what is on the phone
- **Extends:** DR-2452 (the app opens from the phone), DR-0595 (no file over 25 MB), DR-0139 (a stamp for every release), DR-1889 (an index is made, not committed)
- **Word:** Proverbs 21:20

## Context

A weak signal at church showed how much the first screen carries. DR-2452 left the size of it open.

## What was measured

A phone-sized browser, a 10 Mb signal, and a processor slowed four times:

| | Before | After |
| --- | --- | --- |
| Church home shows | 17.9 s | 4.0 s |
| Sent by then | 20.4 MB | 4.3 MB |
| Read by the phone to start | 72 MB | 13 MB |
| A lesson link opened first, nothing kept yet | 21.3 s | 21.8 s |

- The full text of every lesson loaded before the first screen, for everyone, for a count, a title, a drawing and one name.
- Every release renamed every file, so each phone fetched all 20 MB again each time, on cellular too.

## Impact

Everyone who opens any of the apps, first those on a phone plan.

## Decision

1. **Learn opens the lesson books.** So do the screens that search or teach from them. Nothing else asks for them.
2. A screen that only names or counts courses reads `learn-shelf.json`, made from the catalog with the discover index.
3. **The books keep their names between releases.** Their stamp is the week, so a bad stored copy is still replaced within a week. The app itself keeps its stamp for each release, because it must start.
4. The small helpers a book leans on have a file of their own that names no other part of the app. Two builds with a change elsewhere gave the same five names.
5. **The phone keeps the books between releases,** and lets go of one no release names. On Wi-Fi they are kept soon after the app settles, so Learn opens with no signal. On cellular, only once the person has opened Learn: until then, with no signal, Learn says the lessons are not on the phone yet and opens by itself when the signal returns. So do the Speak box and the lesson queues, in their own place, and the rest of the screen stays.
6. With no signal the app no longer reloads itself over a part it could not load.
7. **The app's own pictures are kept once seen,** the last 400, so Learn is not a page of broken squares with no signal. A changed picture is there the next time. A person's own photos are never kept this way.
8. No lesson, search, count or link changed.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
<<<<<<< HEAD
| A lesson link opened on a new phone still loads every book first | agent | closed by DR-2460 |
=======
| A lesson link opened on a new phone still loads every book first | agent | open: open one lesson with its own file, then the rest; re-review: 2026-12-30 |
>>>>>>> origin/main
| The governor's boards bring 5.9 MB of records to the first screen | agent | open: load them with Projects; re-review: 2026-12-30 |
| `learn-courses` is 21 MB, and a file may be 24 | agent | open: split it by department; re-review: 2027-01-05 |

## Verification

`the-lessons-are-not-here-yet.test.jsx`, `the-first-screen-carries-no-lesson-book.test.js`, `the-old-copy-stays-until-the-new-one-can-start.test.js`, and the build measured twice.
