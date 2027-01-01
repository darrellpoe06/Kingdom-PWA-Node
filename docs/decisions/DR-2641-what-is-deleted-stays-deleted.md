# DR-2641: What the church deletes from its calendar stays deleted

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0492, the calendar’s buttons, the relay that reads the church’s website)
- **Type:** feature
**Area:** `0492-what-is-deleted-stays-deleted.sql`, `CalendarThing.jsx`, `ComesAround.jsx`, `church-site.js`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 3:35 and 3:36 AM Central.
**Pairs with:** DR-2630 (Ari keeps the calendar), DR-2634, DR-2618

## Context

Sometimes something goes out that does not reflect the church. He wants it deleted, its flyer with it, and never back. He deleted one tonight and asked us to make sure.

## What was measured

The same delete was done in a practice copy, and Ari was sent back over what he reads:

| what he found | before |
| --- | --- |
| the same flyer | left off |
| the same event under another name | came back |
| the next one, a year later | came back |

Its flyer also stayed on the home page, which reads the church’s website.

## Decision

1. **Delete it** takes it off, and Ari leaves it off: by its flyer, by any name that shares a telling word on that day.
2. **Delete it and never bring it back** holds in every year, and what it was in years past goes too.
3. **Take only its flyer off** keeps the event.
4. **A deleted flyer is left out of everything the app reads from the website,** within about a minute.
5. **Under each month,** the office can say of what was held before: never bring it back.
6. **A person is never refused.** Putting it on by hand makes it wanted again.
7. What was deleted before tonight is remembered the same way. The one he deleted tonight is never to come back.

## Impact

The church decides what stands for it, and it stays decided.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The calendar, what a month held before, the home page’s flyers, the office’s posts | done |
| Every person | The office, a ministry’s own leader, a member, a visitor | done |
| Not in the app yet | Taking the picture off the church’s website itself: that is done on the website | open; re-review: 2027-01-08 |
| What was already there | Only this day, for something that repeats | kept |
| What could be lost | Nothing else on that day is touched | done |
| Every road in | The daily reader, the website, the calendar by hand | done |
| When it fails | Nothing is deleted, and it says so | done |
| Who watches it | The 0492 smoke and `what-is-deleted-stays-deleted.test.js` | done |
| Signed in as them | The office deletes one and sees it gone signed out | open; re-review: 2027-01-02 |

## Verification

`0492-what-is-deleted-smoke.sql` sends Ari back four ways; `one-live-calendar.test.jsx`.
