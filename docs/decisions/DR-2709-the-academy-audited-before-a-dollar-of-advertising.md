# DR-2709 — The Academy audited before a dollar is spent on advertising

- **Status:** Accepted
- **Date:** 2027-01-02
- **Declared by:** Darrell: "Before I spend any money on advertising, I need you to perform a comprehensive
  production-readiness audit of the Academy." "Fix everything you can without my involvement." "Do not launch paid
  advertising or make an unauthorized live purchase."
- **Extends:** DR-2511

## Context

Advertising sends strangers to a buying path that had not been walked as a visitor from an advertisement.

## What was measured

- Live lessons: 190, every one the first load; 20 of them are the ones the corrected file replaces.
- Live answer key: the first quiz file; the corrected file changes 28 questions' choices.
- Live: free lessons 0, product files 0, products on sale 0, mail password absent, live Square absent.
- contact@poetech.us refused mail in June 2026.
- In the code: "Enroll Now" with no product said enrolment was not open even when open; the Complete Academy page
  read "undefined"; a buyer lost the chosen course at sign-in; course pages said "not yet" after launch; the password
  link depended on the shared sign-in mail, whose own address is the server's loopback; no link preview; no
  measurement.

## Decision

1. Enroll with nothing chosen lists what is for sale; the choice is kept for a week and offered again after the
   account and the email proof.
2. Back from Square the dashboard waits for the payment and says so.
3. The Academy mails its own password link, to its students only, on its own two-minute timer. No shared sign-in
   setting changes and the sign-in service is not restarted.
4. Meta is told by a plain request, **never a Meta script**: a script on this address could read every PoeTech
   sign-in. A server report on Square's signed word uses a hashed email. Both are silent until a pixel number exists.
5. A link preview image and tags.
6. Live Square is readied by its own lane, which proves a location takes cards and a verified bank account exists,
   and leaves the checkout closed.
7. Launch needs `POLICIES_APPROVED` as well as `LAUNCHED`.

## Impact

Academy pages and three Academy functions. One new stamp in a student's app metadata. No table changes.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: visitor pages, account, enrolment, dashboard | walked at phone and desktop widths | closed |
| Every person: visitor, student, buyer, administrator | 20 lessons and 28 questions are still the first versions | open: owner loads both corrected files; re-review: 2027-01-09 |
| Not in the app yet: mail password, product files, pixel number, live Square keys, a free lesson | each needs the owner | open: before advertising; re-review: 2027-01-09 |
| What was already there: Enrol from a course page | unchanged | closed |
| What could be lost: a buyer's place in the purchase | kept in their browser | closed |
| Every road in: page, direct request, reset link | each refused or used once | closed |
| When it fails: mail, Square or Meta does not answer | the purchase stands; the person is told | closed |
| Who watches it: the support address | the journey workflow prints who receives its mail | open: confirm it delivers; re-review: 2027-01-09 |
| Signed in as them: student, buyer, administrator | walked on a private copy; no live purchase yet | open: at the first live purchase; re-review: 2027-01-09 |

## Verification

`academy-launch-ready.test.jsx`, `academy-accounts.test.js`, `academy-square-connect.test.js`,
`academy-journey.mjs` (101 of 101 on a private copy with a stand-in for Square).
