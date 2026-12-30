# DR-2376 — The latest message is first, and the box to write in is above it

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (10:55 CT, from his phone, on a door's Messages)

## Context

"Obviously the most recent messages etc should be in chronological order from latest... Who reads text from old to new... makes users have to scroll!!!!! We hate that!!!!!! Fix it!!!"

## What was measured

- Twenty threads (two of them chats with Ari) across the three apps drew the oldest message first. In most, the box to write in sat below all of it.
- Three of them jumped to the end by themselves to hide the problem: Direct messages, the choir and the church family thread. A door's Messages did not even do that.
- Ask the models read the OLDEST 200 questions, so past 200 the newest would never have shown.
- Already latest first: a door's History and payments, the messages inbox, and the list of every home.

## Impact

Everyone who reads a message in PoeTech, Poe Properties or The Love Corner: tenants, managers, owners, workers, members, leaders, the choir, the bus ministry, Shay and her customers.

## Decision

1. Every thread opens on its latest message, with the box to write in above it. Nobody scrolls to see what was just said.
2. One helper, `lib/newest-first.js`, does it where the list is drawn. The stored order is not touched, so unread counts, "Seen" and "Delivered" work as before.
3. With Ari, a question keeps its answer under it, and the latest question is first.
4. Lists where the order is the point stay as they are: lessons, schedules, steps to sign, work orders in the order they came in (DR-1213). The notes inside a work order are latest first.

## Gaps

| Where | Before | After |
|---|---|---|
| Poe Properties: a door's Messages, tenant thread, work order notes | oldest first | latest first |
| PoeTech and church: direct, groups, family thread, choir, song comments, bus, event requests, rate notes, With Grace, books, shows | oldest first | latest first |
| Moore Divahs: customer and Shay | oldest first | latest first |
| Ask the models | the oldest 200 | the newest 200, latest first |
| The old lesson page's tutor | oldest first | left: DR-2375 retires that page |

## Verification

`the-latest-message-is-first.test.jsx` draws a door's Messages, and reads every screen: a message list drawn oldest first, or a thread scrolled to its end on opening, fails the build. On its first run it found one list the search by hand had missed.
