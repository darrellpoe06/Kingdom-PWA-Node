# DR-2379 — Like a lesson, see what is liked most, and a way back to the list

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (11:48 and 11:50 CT, from his phone, with his family's text)
- **Extends:** DR-1700 (the lesson's end), DR-0626 (the orders of a list). Uses table 0064.

## Context

His family: "Is there a way to add a like button to the lessons?" He: "it's there users can't tell... we also are supposed to be allowed to see what others like the most... or the most liked lessons etc... DRs... etc..." And: "at the bottom of the lessons... we need to be able to go to the list again... not only the previous or next."

## What was measured

- No Like on a lesson. The star in the reader's bar is a bookmark, seen by one person, with no word on it.
- The reactions table already held one tap per person per item, for the church feed only.
- The end of a lesson offered the previous lesson and the next, and nothing else.
- The first drawing of the button was white words on white. A photograph of the phone screen caught it; the tests had passed.
- The second was a plain box. Darrell, 12:41 CT: "easy, kind of like a Facebook... Instagram... these likes and hearts... We want quality. We don't want the old antiquated looking stuff."
- The app already had 26 reactions of its own, 22 of them with a verse, on sermons and decisions. The lesson button used none.

## Impact

Every reader, signed in or not. Nothing they had is removed: the star is still the bookmark.

## Decision

1. A heart that says Like, at the top of a lesson and at its end. One tap fills it, it pops, and the count moves at once: "You and 6 others".
   Held, a row opens: a heart, Amen, the Lion, the Lamb, the crown, the Dove, fire. Slide and let go. "All" shows the whole set, each with its verse. A plus opens it for a mouse or a keyboard.
   Double-tapping the lesson's picture likes it. The same heart is on every lesson card and list row.
   One set, from `lib/reactions.js`. True red is the Lamb's alone (DR-0099). Wrestling is kept and shown, never counted as a like.
2. Signed out, the tap opens the sign-in and then keeps the like that was meant.
3. Everyone sees how many. Nobody is shown who. *(Changed 2027-01-02 by DR-2670: people of the same church or family are shown who.)*
4. "Most hearts" is an order for every course's list. All Lessons sorts by Newest, Most hearts or Your hearts, and remembers it. The front of Learn has a Most Hearts button; the Learn home has a shelf of each. (14:34 CT: "how can we sort based on hearts?")
   A tap never leaves a square around a control, in any app: the ring is for a keyboard. The heart on a picture stands without a box, and a like redraws that one heart alone.
5. Decision records carry the same Like and a "Most liked first" order.
6. The end of a lesson says "Back to the list" for its own course, then "All lessons", then previous and next.

## Gaps

| Where | Before | After |
|---|---|---|
| A lesson, a card, a row, a decision record | no Like | the heart, the whole set, and the count |
| Lists | no order by what people like | Most liked |
| The end of a lesson | previous or next | the list, all lessons, previous, next |
| The top of a lesson | the heart only where the lesson had its own cover; Share far below | the heart, + and Share on one row, on every lesson, stand-in cover or not (Darrell 2026-12-25: "Share buttons on the top of the lessons") |
| A course, a series, and the lesson cards on the Learning Zone's home (Darrell 2026-12-25: "Heart the series?") | no heart | a heart on each, and Most Hearts orders the courses (0401) |
| Other things to like (events, music) | none | open: which come next, from what people use; re-review: 2027-01-08 |

## Verification

`like-a-lesson-and-back-to-the-list.test.jsx` taps, holds, slides, double-taps; phone photographs; `0395-likes-smoke.sql` proves a like is one per person, that a signed-out person reads counts and cannot like, and that no name is in the answer.
