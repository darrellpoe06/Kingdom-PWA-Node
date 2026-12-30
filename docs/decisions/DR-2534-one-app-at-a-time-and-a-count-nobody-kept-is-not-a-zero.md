# DR-2534 — One app at a time, and a count nobody kept is not a zero

- **Status:** Accepted
- **Date:** 2026-12-29
- **Declared by:** Darrell
- **Extends:** DR-2489 (our apps: who, when, what), DR-1591 (each visit says which app), DR-0819 (a function used)

## Context

He read that he had opened nothing in Poe Properties, where he and his wife had been all day, and asked how accurate the information is. He asked for our standard sliding tabs, so nobody scrolls past one app to see another, and for the page to make sense to a person.

## What was measured

- Poe Properties and Moore Divahs keep their own tabs and never recorded which one was opened. The visits were right (16 days for him); the screens read 0 for all four people.
- "First Nov 19" was the day counting began, shown as if it were the day each person began.
- Code names were on the page: "Garage.header.press (89)".

## Decision

1. Each app is a tab on the sliding strip, with how many came in. The page opens on the app it is read in.
2. Both apps now record the screen that was opened.
3. A visit whose screens were never counted says so. It is not a zero.
4. A person here when counting began reads that way, with the date.
5. One list words every recorded name; a name not worded yet loses its code marks.

## Impact

Owners who read Users and usage. No earlier number changes.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Our apps is one tab each; the rest of the page already had them | done |
| Every person | Someone with no name on record still shows an email or cell | open: Edit gives them one; re-review: 2027-01-05 |
| Not in the app yet | Screens opened before tonight in those two apps cannot be recovered | said on the page |
| What was already there | Every person, date, role and count stays | kept |
| What could be lost | None | none |
| Every road in | PoeTech and The Love Corner show the same page | done |
| When it fails | It says why it could not be read, as before | done |
| Who watches it | A test fails if an app with its own tabs stops counting them | done |
| Signed in as them | Seen by him after it is live | open: Darrell; re-review: 2026-12-31 |

## Verification

`our-apps-who-when-what.test.jsx`.
