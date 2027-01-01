# DR-2617 — Give something of mine, and plan it with whoever leads the ministry

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2608 (give clothes from the app), DR-2609 (a pickup has a day), DR-2610 (the church shops first), DR-2328 (people reach each other here)

## Context

"I should just be able to give something... take a picture of my clothes, upload it... state the size... It should have a timestamp and a date that I put it in there, and then when I expect to deliver it to wherever, and schedule that with Deacon Smith... and be able to send something to Deacon Smith as a message through the app." Then: "any user... can actually message the leader of that ministry. And the ministry leadership can get the information and message back."

## What was measured

- On the ministry's own page, "Give something" opened the table where the leader hands clothes to somebody. The form for giving your own was only on the Ministries page.
- A gift showed a day and no time. Only the leader could set a time, only for a pickup, and with no place.
- A giver could not message the leader, unless both were already open to one another.
- When the list could not be reached, choosing another part hid the reason and the way to try again.

## Decision

1. **Give something** opens the form, first on the page: take or choose pictures, size, your own words, and, if you know them, the day, time and place. The table is **Hand something out**.
2. Every gift shows the day and time it was put in, to the giver and to the leader.
3. Either side names a day, a time and a place. The other says "That works" or names another. Yes is to the time on the screen, so a time that just moved is asked again.
4. Anybody giving, or who chose something in the store, may message whoever runs the ministry, and the leader may message them back, in the app's own direct messages. It stays open for sixty days after. With no leader named yet, it is the church office.
5. Their phones ring for a new plan, a changed one, and a yes. No name is on the lock screen.

**Kept and changed.** DR-2608's, DR-2609's and DR-2610's `clothes_offer`, `clothes_i_gave`, `clothes_gifts`, `clothes_chosen`, `clothes_to_ring` and `clothes_pickup` keep every rule and add the plan. DR-2328's `users_can_dm` is word for word with one more way in; somebody cut off stays cut off.

## Impact

A person gives, plans and talks it over in one place, and the leader answers from the same gift.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Give something, Being given, Chosen, the store, Messages | done |
| Every person | A giver, a leader, a member, somebody outside the church, the office | done |
| Not in the app yet | The same way to message the leader from every other ministry's page | open: today they ask to join and are written back to; re-review: 2027-01-07 |
| Not in the app yet | The plan is not on the church calendar | open; re-review: 2027-01-14 |
| What was already there | The table, the pickup time already set, every count and every ring | kept |
| What could be lost | A phone that has not updated still sets a pickup | kept, tested |
| Every road in | The Clothes Ministry tab and the Ministries page | done |
| When it fails | It says so, and "Try again" stays on the screen | done |
| Who watches it | `0480-give-something-of-mine-smoke.sql`, `give-something-of-mine.test.jsx` | done |
| Signed in as them | A real gift from Darrell, answered by the deacon | open: Darrell; re-review: 2027-01-04 |

## Verification

In the database, as a giver, the leader, a member and a stranger: the plan is asked, moved, agreed and written down; a stranger and a member move nothing; the giver and the leader message each other and nobody else; the way to write closes when a gift is taken back. In a phone-sized browser it fits at 390 and 805 wide.
