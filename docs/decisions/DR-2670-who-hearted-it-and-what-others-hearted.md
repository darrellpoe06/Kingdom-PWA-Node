# DR-2670: Who hearted it, and what others hearted that I have not

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (names are shown to other people)
- **Type:** feature
**Area:** `infra/supabase/migrations-auto/0507-who-hearted-it.sql`, `app/src/components/{HeartedBy,LikeButton,LatestLessons}.jsx`, `app/src/lib/likes-store.js`
**Asked for by:** Darrell, 2027-01-02, 12:30 and 12:31 AM
**Changes:** DR-2379, item 3 ("Nobody is shown who")
**Pairs with:** DR-2628 (one name), DR-2473 (one person, one account), DR-2654 (who reads the lessons)

## Context

"We should also be able to see what other people hearted that we did not heart, so we can actually pick stuff that other people picked... So we should have 4 options." Then: "these are the users that like this lesson. Oh, they like that lesson, I want to read that lesson, right? Just motivation to have someone engage."

## What was measured

All Lessons had three orders: Newest, Most hearts, Your hearts. On his phone nearly every heart was his own, so Most hearts read the same as Your hearts. The database kept who gave each heart and told nobody.

## Decision

1. **A fourth choice, Others’ hearts:** lessons somebody else hearted and the reader did not, the most of their hearts first. One hearted from that list stays in place until the list is picked again, so nothing moves under a finger.
2. **The names, under the lesson:** "Ann, Bo and 3 more hearted this". A tap shows everybody and what each gave. In All Lessons, on the lesson, and on a course and a series.
3. **A name is told only to somebody signed in who shares a church or a family with the person.** Never to a visitor. Sharing only a therapy practice, a landlord’s homes or a business never shows a name: being there is their own business. Everybody else is counted.
4. **A child’s name is told only to their own family.**
5. **Anybody can turn their own name off,** in the same place the names are shown. They are then counted, not named.
6. Wrestling with a lesson is never named, and a heart on a decision record is not.

## Impact

Hearts given before today are named too, by the same rule. Nothing already on the screen was taken away.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | All Lessons; the lesson, its start and its end; a course; a series | done |
| A course’s own list, and the cards | The number only, so each lesson stays on one line (DR-1729) | open, if he wants names there; re-review: 2027-01-09 |
| Every person | Church, family, child, visitor | done |
| Not in the app yet | Word that somebody you know hearted a lesson | open; re-review: 2027-01-09 |
| What was already there | The heart, the whole set, the count, the three orders | kept |
| What could be lost | Somebody’s privacy: the rule is in the database, and a name can be turned off | done |
| Every road in | The heart, the row of reactions, the double-tap | done |
| When it fails | The count stands and nobody is named | done |
| Who watches it | The 0507 smoke, `who-hearted-it.test.jsx` | done |
| Signed in as them | His own list with other people’s hearts | open: Darrell; re-review: 2027-01-04 |

## Verification

The smoke seats made-up people in a church, a family, a practice and a landlord’s homes and asks as each, a visitor included. The list, the line and the switch were looked at on a phone-size screen.
