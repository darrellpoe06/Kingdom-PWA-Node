# DR-2320 — It is what it is: nothing about a person's home is written down until somebody says it

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Corrects:** DR-2292 (dates default to today), for the days a person moved in or out
- **Extends:** DR-2273 (is anyone living there), DR-2303 (moving in)

## Context

Darrell, on a paper reading "Moved out: December 24, 2026" about a tenant who lives there: "All we wanted to do was make him be the tenant who lives in the house... if we do have a move out, we can do a move out, but we don't want to make a move out when it ain't a move out. We want it to be what it is when it is what it is." And: "every situation that's possible should be available... when our manager has to call him because he's late, she's got his number."

## What was measured

- His record was right all along: rented, his name, his rent. The paper had not been filed.
- The move-out paper sat in one flat list beside the lease, and opened with today as the day he left.
- A lease that ran out read as "moved out" in the home's history, for any tenant gone month to month.
- There was no move-out in the app at all. The only thing that looked like one was that paper.

## Impact

A log that says a thing nobody said is worse than an empty one. It could have been signed, and shown to a court.

## Decision

1. **A day a person moved in or out is never filled in.** Unknown stays a blank with a name, and is asked for. "Dates default to today" stands for the day a paper is written and the day a payment is taken.
2. **They live here until somebody says they left,** or somebody else has lived there since. A lease running out ends a lease.
3. **Who lives here** is at the top of Rent, Documents and People: the name, the rent, and their number to call or text. A manager who may open the home sees it.
4. **What is really happening, each its own button:** paid or late; something broken; a paper; fix their name or number; they told us they are leaving; they are staying after all; they have moved out. Leaving and gone are two different things (0381).
5. **Gone needs a day somebody chose,** says the sentence back before it is saved, and can be taken back.
6. **Papers sit under what they are for.** The move-out paper asks "Is he moving out?" by name first, and files nothing without the day.
7. **For any AI building here:** putting a person's facts on a home is only that. Never pair it with an event nobody named, and never fill an event's day.

## Verification

- `it-is-what-it-is.test.jsx`: opening changes nothing; no day by itself; leaving is not gone; a mistake is taken back whole (it caught the undo running itself).
- `a-paper-opens-already-finished.test.jsx` pinned today's date as the move-out day. It now pins the blank.
- Re-review 2027-01-14, with the first real move-out.
