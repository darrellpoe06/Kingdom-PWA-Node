# DR-2544 — Scriptures and titles in their places

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2530 (a service is planned ahead), DR-2540 (tap to the verse)

## Context

"If this is for the Giver's Creed, then these would be the scriptures for the Giver's Creed in that time. If this is for the sermon, these would be the scriptures for the sermon... and maybe have preset titles... inside of the order of service... quickly editable."

## What was measured

A planned part held one thing for the wall. A preacher's list of scriptures had nowhere to wait, and the presenter knew nothing of the Order of Service.

## Decision

1. Each part of a planned service can hold a list: scriptures, titles, any words. Its own name is always there.
2. In the plan they are added by tapping a book, chapter and verses, or typing. Tapping one brings it back to change.
3. While the service runs, the part that is up shows its list, one tap each. The presenter shows the same list, on the part whose time it is.
4. What is up on the screen can be kept for any part with one tap.
5. What two people keep at the same moment is all kept.

## Impact

Whoever runs the screens for the church. Everybody else sees no change. Outside the church's own app it waits behind a button, because asking makes a person known to the church.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The plan, the running service, the presenter, the Scripture page | done |
| Every person | Only those the office lets run the wall can read or change it | kept |
| Not in the app yet | Songs kept in their places the same way | open; re-review: 2027-01-03 |
| What was already there | Lining up on one device, the plan's one thing for the wall | kept |
| What could be lost | Nothing | checked |
| Every road in | From the plan, and from what is up now | done |
| When it fails | It says it could not be kept | done |
| Who watches it | `scriptures-in-their-places.test.jsx` | done |
| Signed in as them | With the media team, on New Year's Eve's order | open: Darrell; re-review: 2026-12-31 |

## Verification

Six tests, with the plan's and the wall's own.
