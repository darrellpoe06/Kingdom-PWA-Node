# DR-2269: One record, the same on every page

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-1719 (one person, one record), DR-1261, DR-1577, DR-1460
- **re-review:** 2026-12-30, on the reader's own tablet: the strip, the class record and the Institute read the same

## Context

Darrell, with three pages of one record open: *"How can all of this be true?!! Collectively? Which one didn't I test on? How many total did I read?"* and *"Even this must sync!!"*

## What was measured

Read from the code and from the signed-in record on a second device.

| Page | Lessons read | What it counted |
| --- | --- | --- |
| The strip at the top of Learn | 282 | the account's rows and readings this tablet had not sent |
| The record under it | 258 | the account's rows |
| The Institute | 277 | the rows, with 19 Kids Zone games counted as lessons |

- A finished reading was sent to the account only while its own course was open, so readings from Latest, Find or a link stayed on the device.
- The 19 "lessons the catalog no longer carries" are Kids Zone games. No lesson was dropped.
- The average said 100% with one exam at 25%: 99.6% rounded up.
- "Understood" left out exams filed with no course, or under another course.
- Reading places name no account, so the next person on a shared tablet could be credited with them.
- Institute cards said "Start course" on courses already begun.
- The Institute read a list without the six walks through the Word that Learn builds, so its Old and New Testament study was missing.

## Impact

A record a reader cannot trust is not used. Every learner's figures were affected the same way.

## Decision

1. `lib/one-record.js` makes the rows once. The strip, the Record tab, the class record and the Institute all count those rows.
2. Every finished reading on a device is sent to its reader's account, whichever course is open. After a change of reader, only what was finished since belongs to the new one.
3. Games are named as games and never counted as lessons.
4. An average reads 100% only when every exam is 100%.
5. The record names the exams left: tried and not passed first, then never taken. Each opens at its exam.
6. Institute cards say how many lessons are read, and Continue when any are.
7. Biblical Studies lists the six walks, Historical Truth and the 1619 research course as open study. The certificate's required courses are unchanged; those are the church's to decide.

## Verification

`one-record-everywhere.test.jsx` holds the three pages to the same figures over one set of rows, with a game, a row filed with no course, a failed exam and an unsent reading in it.
