# DR-2631 — The Bible Study sheet is filled in on the phone, and kept

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2587 (what the office keeps putting up has a place), DR-2630 (Ari keeps the calendar), DR-2452 (kept on the phone)

## Context

"People should be able to use their phone and click in these forms and type in them and use them and save them... We're going to physically be sitting in the church. So if we want to be able to open up to whatever the latest is, instead of having pieces of paper everywhere... and then actually keep the documentation." "Even if we got to create our own form, that's even better than that form. I don't like that white look."

## What was measured

This week's page, read by the same reader: the day, the passage, the preacher and all four points, each one right. The week before was lost when the page was replaced.

## Decision

1. Each week's points are a sheet in the app, in our own design and each person's own look. It opens to the newest week.
2. Under each point is a place to write that grows with the writing, and one more at the end for anything else.
3. It saves as it is typed: on the phone at once, and to the person's account when there is a signal. Earlier weeks open with what was written then.
4. What a person writes is theirs. No leader, owner or office reads it. They can send or copy it themselves.
5. The passage opens under its name, from the KJV.
6. Ari reads each new sheet by the same free reader as the calendar. This week's is up now; the next waits on the same daily run (DR-2630). A poor reading never takes a point away from a sheet people have written on.
7. The church's own page stays, under the sheet.

## Impact

People write in church on the phone in their hand and have it afterward. The office changes nothing about how it works.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | From the Office, in both apps | done |
| Every person | Anybody can read and write on it; signed in, it follows them to another phone | done |
| Not in the app yet | The Bible trivia filled in the same way | open; re-review: 2027-01-14 |
| Not in the app yet | The sheet beside the live service, and a reminder on Wednesday | open; re-review: 2027-01-07 |
| What was already there | The church's page, full size | kept |
| What could be lost | Nothing: what waits on a phone is never covered by an older copy | done |
| Every road in | From the Office, and the front page's button to it | done |
| When it fails | No sheet read: the church's page shows as it did | done |
| Who watches it | `study-sheet.test.jsx`, `0487-the-study-sheet-smoke.sql`, `read_days.py --selftest` | done |
| Signed in as them | Darrell, on his phone | open: Darrell; re-review: 2027-01-04 |

## Verification

By test: typing, an earlier week, no signal, not signed in. The smoke has a second person try to read, change and erase the first one's notes. Pictures at 390 and 780 wide.
