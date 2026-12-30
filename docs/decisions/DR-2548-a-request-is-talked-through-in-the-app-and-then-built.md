# DR-2548 — A request is talked through in the app, and then built

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-0625 (every intake reaches an outcome), DR-2326 (Ari looks for what waits), DR-2339 (an owner's asking is the yes), DR-2343 (who goes first)

## Context

"I need an option to say that this needs to get done right away... Plan, research again... Like, ask questions. I need to be able to go back and forth... and then push it to execute after we get done agreeing... Inside the app." And: "Make sure you review decision records." The note on his screen was approved in October and offered only Read, Already done, Ask for more and No.

## What was measured

Nothing in the app let an owner speed up, plan or question an approved request. The builder's list was ordered by date, so a pressing one looked like any other.

## Decision

1. Each request has **Do it right away, Plan it, Research it again, Ask or talk about it.** Once there is a talk, the first reads **We agree. Build it now.** It can be held again.
2. The talk is kept with the request, in order, saying who spoke. Only its space's owners and administrators on Ari's list read it or add to it.
3. Our own machine answers. It costs nothing and nothing leaves the house. Its words are marked as not checked. It cannot give the word: the database refuses.
4. Decision records that may matter are shown beside the talk and given to the machine. A record it makes up is not shown as one.
5. What gets the word goes first, on its own line. What was asked and not answered has a line too, and can be asked again.
6. A builder reads the whole talk by a locked read (`node scripts/sealed-read.mjs asked`) before starting.

## Impact

Every button that was there is still there. The same talk opens on the Projects feedback board. Nothing runs on a clock and nothing is spent.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Ari's list, a person's notes, the feedback board | done |
| Every person | Owner, administrator, member, another house | done |
| Not in the app yet | The word does not start a builder by itself; a session does the building | open: Darrell's choice; re-review: 2026-12-31 |
| Not in the app yet | The same talk on a lesson or a research link; they keep their own buttons | open; re-review: 2027-01-05 |
| What was already there | Every button, count and line | kept |
| What could be lost | A question asked while the house is away: kept first, then answered | done |
| Every road in | The list, the board, the locked read | done |
| When it fails | It says so, and the words stay | done |
| Who watches it | `0456-talk-it-through-smoke.sql`, `talk-it-through.test.jsx` | done |
| Signed in as them | On his phone, with the live house machine | open: Darrell; re-review: 2026-12-31 |

## Verification

The smoke as an owner, an administrator, a member and another house's owner. The screen by test and by photo at 360 and 910 pixels.
