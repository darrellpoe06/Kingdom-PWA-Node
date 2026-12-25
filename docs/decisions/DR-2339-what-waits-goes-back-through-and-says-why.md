# DR-2339 — What waits goes back through by itself, and says why it waited

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2326 (gaps are found and fixed), DR-1710 (the builder's retry door), DR-0616 (a note says where it stands), DR-0111 (do not ask twice)

## Context

Darrell, on Ari's list of waiting work: "click that space and manage?" Then: "why do I need to see them? I already wanted them." Then: "make it automatically go back through the process again. However, give me a report so I can understand what the issue was in the first place ... if I want to do something different, I can."

## What was measured

- 54 notes, 13 requests and 107 lessons had waited too long, the oldest since May 27. The list named them and could not be opened.
- Nothing moved a note after it was sent, and nobody was given a request.
- 40 waiting lessons read "The builder said why in words this page does not know yet": the reason was on the row and not shown.

## Impact

What an owner had already asked for waited to be asked for again.

## Decision

1. **An owner's asking is the yes.** Their requests, and their notes of something to fix or do, go to the build list by themselves. A question still waits for an answer. Anybody else's note is still read by a person.
2. **A lesson a build failed on is offered again by itself,** once a week at most for each, 25 at a look. The builder's own limits hold.
3. **A yes is not where work goes to be forgotten.** What is approved and not built after two weeks has its own line, named as ours to do.
4. **Every line opens to a report:** what went wrong, what happens now, how many for each reason, and each thing with its own reason, in the builder's words when there are no better ones.
5. **The buttons are for a change of mind:** next in line, not a lesson, take it back, undo; build it, read, done, ask for more, no.
6. The count and the list are read from one place, so they cannot disagree. Words are shown only where the reader may already read them.

## Verification

`0388-open-what-waits-smoke.sql` as an owner, an admin, a member and another house's owner; `ari-says-why.test.jsx`. Putting a request on the list does not build it: who builds, and how fast, is measured on the new line. re-review: 2026-12-31.
