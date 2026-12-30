# DR-2489: Our five apps: who, when and what

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell. 12:06 PM CT: see all the apps on each person; Shay is the owner of Moore Divahs and the list should say so; he began all of it, so he is not five months old here. 12:07: we have five apps, and we should know who, when, where and what, so we can support everything
- **Extends:** DR-1591 (each visit says which app it was), DR-2488
- **Word:** Proverbs 27:23

## Context

He read the Signups list and found things about his own people that were wrong or missing.

## What was measured

- Each row named three apps. Moore Divahs and TLC were shown only if a person had opened them.
- The owner of Moore Divahs wore the badge "Other". The list knew the family, the church and new sign-ups, and nothing else by name.
- "Account created" was the age of one sign-in. His was made again five months ago, so the person who began it all read as newer than his family. The first of it was written down on 2026-04-27.
- "Never" was shown for people with visits from before apps were recorded.
- What each person opened is recorded, and was shown only as one mixed list for 30 days.

## Impact

Darrell and Christina, who support everyone from these lists.

## Decision

1. **Our apps,** a new part of Users & usage: all five, each with who came in, when they last did, on how many days, and what they opened there. Under it, who has a place and has not come in.
2. **Every row names all five.** Where there are older visits it says "not since" the day we began recording, not "never".
3. **A person wears their place by name:** "Moore Divahs, owner". "Other" is left for someone with no place that has a name.
4. **"With us since"** is the first thing on record of a person, across every sign-in they have had. His row says he began PoeTech, and the day.
5. **What somebody opens in the therapy app is not shown to anyone,** and never leaves the database. Only that they came, and when.
6. Only the owners of the platform read this. "Where" means which app and which screen. No one's location is taken.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: Signups rows, Our apps | three apps | closed: all five on both |
| Every person: an owner of one app who wants this for their own | nothing | open: the same for one app, to its owner; re-review: 2026-12-30 |
| Not in the app yet: has a place, never came in | not said | closed: listed under each app |
| What was already there: visits before 2026-11-19 | counted with no app | closed as it must be: they count toward "with us since", and no app is guessed |
| What could be lost: the badge, the dates, Usage on a row | there | closed: all kept |
| Every road in: a sign-in made again, or two made one | started the clock over | closed: the first of any of them |
| When it fails: the database has not taken 0432 | n/a | closed: the rows read as before, and Our apps says so |
| Who watches it | n/a | closed: the smoke on the whole database |
| His first months of work, before there was a sign-in | not in any list | open: the days worked from the project's own history; re-review: 2026-12-31 |

## Verification

`0432-a-person-is-edited-from-anywhere-smoke.sql` reads each app back as the owner, and is refused as anyone else. `our-apps-who-when-what.test.jsx` and `which-app-each-person-opened.test.jsx` hold the screens.
