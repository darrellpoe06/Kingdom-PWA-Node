# DR-2663: Every app can be picked on the calendar, and Money is on it

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0503, the shared calendar)
- **Type:** feature
**Area:** `app/src/components/calendar/LiveCalendar.jsx`, `app/src/lib/live-calendar.js`, `app/src/lib/calendar-money.js`
**Asked for by:** Darrell, 2027-01-01, 3:52 PM
**Pairs with:** DR-2618 (one live calendar; its rule that an app’s calendar never shows another’s is now: it opens on its own, and the person may add another they belong to), DR-2656 (homes on it)

## Context

"Where are the other apps data? Like, we should be able to pick anything from Poe Properties to the Love Corner to whatever we want."

## What was measured

Read from the live database as his own account: ten things in all of January 2027, four church events and six projects. He belongs to all five apps. The picker listed a place only when it had a thing in the days on the screen. The bill, tax and subscription tables the calendar reads hold no rows: a family’s bills are kept in the app’s own Money pages.

## Decision

1. **Every app the person belongs to is a button, always,** with how many it has in these days. One, several, or every one.
2. **Money’s days come from Money’s own list,** the one Bills Due is made from: a name and a day, no amount, nothing guessed, only for whoever has the Money page.
3. **Orders, licenses, job openings, applications and goals** are on it, each under its own table’s rules. No customer, applicant or client is named.
4. **Each app’s own calendar opens on its own app,** and remembers what was picked.
5. A thing goes with the app it is for: a bill of Poe Properties is under Poe Properties.

## Impact

One calendar answers for the church, the homes, the family, the practice and the shop.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech, The Love Corner, Poe Properties, TLC, Moore Divahs | done |
| Every person | A person sees only what each app already lets them read | done |
| Not in the app yet | Bills on the calendar inside Poe Properties and TLC, where the Money pages are not open | open; re-review: 2027-01-08 |
| Not in the app yet | The church’s weekly services when it is picked inside another app | open; re-review: 2027-01-05 |
| What was already there | Kinds, ministries, whose, every view | kept |
| What could be lost | Nothing | done |
| Every road in | The Calendar tab in all five | done |
| When it fails | A list not read is named; the rest shows | done |
| Who watches it | `0503-every-app-is-on-the-calendar-smoke.sql`, `every-app-is-on-the-calendar.test.jsx` | done |
| Signed in as them | All five buttons on his phone, with his own bills | open; re-review: 2027-01-02 |

## Verification

The smoke reads it as the owner and as a stranger; the page tests pick one, two and every app.
