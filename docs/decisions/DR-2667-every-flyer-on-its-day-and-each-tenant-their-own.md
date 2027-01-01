# DR-2667: Every flyer the church put out is on its day, a flyer stays with its event, and a tenant’s calendar is proven to be their own

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (church calendar, one migration)
- **Type:** feat
**Area:** `app/src/lib/church-flyers-put-out.js`, `app/src/lib/live-calendar.js`, `app/src/components/calendar/`, `infra/supabase/migrations-auto/0505-a-flyer-stays-with-its-event.sql`
**Asked for by:** Darrell, 2027-01-01, 4:35 to 4:38 PM
**Pairs with:** DR-2666 (each Sunday’s own flyer), DR-2630 (flyers on their days), DR-2618 (one calendar), DR-1167 (a tenant’s window)

## Context

"Put those flyers out... if there’s multiple flyers, make it a multiple flyer day... so that we can see what we’ve done and we can use it as inspiration. But at the same time, it pushes us out to the future." On GriefShare: "should be easy to find, identify, and put in proper locations." On Poe Properties: "each tenant should only be able to see their own information... I want to validate and verify."

## What was measured

- 1 of 10 GriefShare days and 1 of 14 reading program days had the flyer.
- The flyers in the church’s emails since March 21, 2026 that were on no day were found and put on theirs.
- The Friday Family Fun Nights flyer names five nights still coming; none was on the calendar.
- Live, as each of the 3 people with a tenant account: nothing of another home, in the calendar or in the tables under it.

## Decision

1. **Every flyer is on its day.** Several on one day are several cards, and the month’s square shows up to four. None is shown twice.
2. **A Flyers view:** what is coming first, then what has been, a year at a time.
3. **An event that comes again within 14 days wears its flyer on each of its days.** Last year’s does not lend one to this year’s, and a guest speaker never does. Taken off one day, it stays off.
4. **What is coming is an event on the calendar,** where the office can move it or take it off. The list only gives it its picture.
5. **Two homes with one of everything are asked about by seven people on every push:** each tenant, somebody in the household, a former tenant, a worker, a stranger and the owner.

## Impact

The church can look back at a year of its flyers and see the next ones. A change that let one tenant see another’s home would stop before it went out.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The calendar in the church app and PoeTech | done |
| Every person | Everybody, signed in or not | done |
| Not in the app yet | Flyers from before March 21, 2026 that are not on the website | open; re-review: 2027-01-08 |
| What was already there | Flyers the office put on its days come first | kept |
| What could be lost | Nothing | done |
| Every road in | Month, day cards, Flyers view | done |
| When it fails | The day shows without its picture | done |
| Who watches it | `one-live-calendar.test.jsx`, the 0505 and tenant smokes | done |
| Signed in as them | The live calendar after it ships | open; re-review: 2027-01-02 |

## Verification

The tenant test was shown to catch four kinds of leak by opening each one on purpose in a practice copy.
