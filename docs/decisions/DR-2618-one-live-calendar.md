# DR-2618: One live calendar

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-1585, DR-1586, DR-1587, DR-1644 (the church calendar), DR-1596 (what has happened is archived), DR-2470 (the same send twice is one), DR-2598 and DR-2609 (serving times)

## Context

"I think everything needs an actual calendar... digital, data-driven live calendar where it can coordinate and keep track of all of the different workflows." "Timeline views that look like project plans." "Every Sunday... every Wednesday... it'll automatically pull things to the calendar. People will be able to add things to that calendar from all the ministries... edited by the administrative staff if anything doesn't look right... everyone to be able to work their area." "You wouldn't see the weedier things."

## What was measured

Twenty lists kept a day, and no page showed two of them together. An event typed on the PoeTech calendar was kept on that phone only; the table made for it had never been written to.

## Decision

1. **It fills itself.** `calendar_things()` hands back everything with a day that the person may already read. Nothing is copied: a bill is changed in Money and moves here. The weekly services, serving times and the bus take their places by themselves.
2. **Four ways to look:** month, week, list and timeline. The timeline runs from one day by the hour, a lane for each ministry, to a week, a month, three months and a year. This Sunday and This Wednesday are one press.
3. **Everyone works their own area.** Whoever is on a ministry's team adds, changes and calls off for that ministry. The church office does for all of them. The family and each business keep their own.
4. **Two layers, chosen in plain words when adding:** everybody in the church, or only that ministry's own team and the office. Media and IT see each other's. What the church is working on stays open to its members.
5. **What is private stays off it:** no amounts, no tenant's or guest's name, no reason somebody is away, nothing clinical. TLC's holds only what its staff put there.
6. **Same place, same time** is said when two things meet.
7. An event written on one phone is marked, and goes to the shared calendar only when its owner presses.

## What is kept from before, and what changes

- DR-1585, DR-1586, DR-1587, DR-1644: the church's Events page, its archive, suggestions and pictures are as they were. It now also draws an event that repeats, and never a team's own.
- DR-1596: a church event that has happened is archived, never lost. Kept.
- The PoeTech Money calendar, its bills, incidents and reminders are kept, with a way into this one.

## Impact

Everyone signed in to any of the five apps.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech, The Love Corner, Poe Properties, Moore Divahs, TLC's staff | done |
| Every person | Office, leader, team member, media, IT, member, family, assistant, another business, stranger | done |
| Not in the app yet | A ring to the phone before something on it; it goes to nobody by itself today | open; re-review: 2027-01-07 |
| Not in the app yet | Sending it to a phone's own calendar, and printing it | open; re-review: 2027-01-14 |
| What was already there | Every calendar, list and reminder | kept |
| What could be lost | One day of a weekly thing is called off by itself; the rest stays | done |
| Every road in | The menu, the church's tabs, Events, Money | done |
| When it fails | A list not read is named; no signal shows what the phone last had, without money or homes | done |
| Who watches it | `one-live-calendar.test.jsx`, `0483-one-live-calendar-smoke.sql` | done |
| Signed in as them | Darrell, a ministry leader and a member, on their own phones | open: Darrell; re-review: 2027-01-04 |

## Verification

By the smoke on a full database as ten kinds of person, by test as each uses the page, and in a real browser at a phone's and a computer's width.
