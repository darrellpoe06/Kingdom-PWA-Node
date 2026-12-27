# DR-2432 — The path to a certificate: 36 named lessons, each passed, on a foundation that is the Word

- **Status:** Accepted for the page and the measuring; the requirement itself is **proposed until Bishop Gwin approves it**
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-1628 (the required core changes only by a decision, his and the office's), DR-1460, DR-2431 (L669)

## Context

He said the Institute should decide which courses, and how many, a person must pass: a chosen core for depth, Understanding and Wisdom according to the Word, the rest being what it is, mapped out and measured in a way that makes sense to someone who wants a certificate from the Church of the Living God. He wants people to look forward to ministry training and to see how the Word makes the courses, and why it is the foundation.

## What was measured

- The certificate check counted a **whole course as passed when one lesson's test in it was passed**. One of fourteen lessons finished "Who He Is".
- The list a student was held to was the one their own browser sent. An empty list read as complete.
- Nine lessons chosen for the core had tests of one or two questions.
- **Eleven lessons have names of 121 to 139 letters. The record allowed 120, so a grade earned in any of them was refused on the person's account.** A shared link's record allowed 128.

## Impact

Everyone studying in the Institute, and anyone who took a test in one of those eleven lessons. No one is enrolled yet, so no one's certificate changes.

## Decision

1. Six foundation courses of four lessons for everyone, then three courses of four for the certificate chosen: **36 lessons, 36 tests**. The foundation counts toward every certificate. All other lessons stay open.
2. Each lesson was chosen on its subject, its verses and its opening; the full texts are for the Bishop's own reading before he approves. Each comes from a Word-and-house course, and names its verse. The list is in `institute-core.js`.
3. The Institute has a page, **The Path**: why the Word is the foundation, how a course is made from it, what ministry training is for, then the path with each lesson, what is passed, and the next one.
4. It says **Proposed** until the office records the Bishop's approval with one button. Migration 0409 keeps the approved list; the server copies it when a person applies, and it cannot be shortened by the browser or changed afterwards.
5. Every named lesson must be passed. An enrollment that requires nothing is never complete.
6. Thirty questions were added, so those nine tests have five or more, each on its verse.
7. A lesson's whole name now fits in every record that keeps one.
8. No accreditation and no degree is claimed.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The Bishop's yes to these 36 lessons, or his changes | Darrell, Bishop Gwin | open: show him The Path; re-review: 2027-01-10 |
| A test is graded on the person's own device, and the answer is sent as passed or not | agent | open: grade the required tests on the server before the first certificate is issued; re-review: 2027-01-12 |
| Grades refused in the eleven long-named lessons are still on the devices they were earned on | agent | open: send them up when the device next opens; re-review: 2026-12-30 |

## Verification

`institute-core.test.jsx`, `0409-a-certificate-names-its-lessons-smoke.sql`, and the 0325 walls run again after it.
