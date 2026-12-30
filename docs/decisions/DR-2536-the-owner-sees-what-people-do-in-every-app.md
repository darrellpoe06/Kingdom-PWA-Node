# DR-2536 — The owner sees what people do in every app, and one tap goes there

- **Status:** Accepted
- **Date:** 2026-12-29
- **Declared by:** Darrell
- **Extends:** DR-2534 (one app at a time), DR-2489 (our apps), DR-1591 (which app), DR-0840 (what one person uses), DR-1334 (the health robot's PIN), DR-0092 (errors kept on the device), DR-0094 (whoever is responsible decides)

## Context

He owns Poe Properties and was told his manager's usage was hers alone. He asked to tap a count and see just those visits, latest first; to tap any of them and go there; to know what tenants and managers open most, when, and where they get stuck; and which app each person signed up in. He noticed our own sign-in check had been quiet two months.

## What was measured

- The usage rule counted members of a space only. Managers, workers and tenants come in by invitation or lease and are members of nothing.
- A lesson opened was counted without saying which. Errors never left the phone they happened on.
- No account said which app it was made in. Until 2026-07-31 PoeTech was the only app.
- The health robot has not signed in since 2026-11-05: its PIN became a secret nobody set, the step skipped itself, and every run stayed green. Its reset input never crossed the ssh line.

## Decision

1. Whoever runs a space sees the usage of everybody in it, however they came in. The owner of the platform sees everybody.
2. What someone opened in the therapy app is told to nobody else; that they came is.
3. A count opens its visits, newest first, and each one opens the page or lesson it names.
4. Each app shows one kind of person at a time: opened most, busiest day and hours (never on fewer than 10 visits), where it broke, and the Poe Properties pages none of them opened.
5. An error is counted by the screen it happened on, once each time the app is opened. Its words stay on the device.
6. A new account keeps the app it was made in. An older one says it where the first day shows it or only one app existed; otherwise the row says it was not recorded.
7. A person is shown by their name, email and cell. The front of an email is not a name; one we do not have is said. (14 rows hid a name we held.)
8. A robot that cannot sign in ends its run red. Its row says when it has stopped.

## Impact

Owners and admins of any space, on Users and usage. Nothing a person could see is taken away. Kept from 0145 and DR-0094: the people responsible for a space see its use, a stranger never does, and each person still owns and can delete their own record. What changes is who counts as in the space.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech and The Love Corner open this page; a landlord's own page in Poe Properties does not have it | open; re-review: 2027-01-05 |
| Every person | Tapped as owner, landlord, manager, tenant and stranger on a practice database | done |
| Not in the app yet | People's own feedback words beside these counts | open; re-review: 2027-01-02 |
| What was already there | Every count, date, button and lesson row | kept |
| What could be lost | None | none |
| Every road in | Google sign-ups say their app by the first visit, not at the first moment | open; re-review: 2027-01-05 |
| When it fails | Each part says it could not be read | done |
| Who watches it | Tests; and the robot's own run | done |
| Signed in as them | The robot's old password is still on its account, so it stays red until that is reset | open: Darrell's yes; re-review: 2026-12-31 |

## Verification

`what-people-do-in-every-app.test.jsx`; `0455-…-smoke.sql` on the whole practice database.
