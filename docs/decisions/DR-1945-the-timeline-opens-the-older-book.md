# DR-1945 — The timeline opens the older book, and says why the counts part

- **Date:** 2026-12-16
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture / the older-books shelf / the timeline
- **Sent in by:** Darrell, 2026-12-16
- **Pairs with:** DR-1944, DR-1937, DR-1234, DR-0076, DR-0098, DR-0100

## Context

DR-1944 listed the older books on the timeline but a reader could not tap
through to one. Darrell asked for that. He then asked whether the timeline is
telling us Jubilees is wrong, or whether it is out of the context of how to
read historical events. The screen showed the gap and did not say why.

## What was measured

- A lesson already opens the Bible from a timeline by a plain address and one
  sessionStorage entry (`bible-timeline-link.js`). The same road fits here.
- Jubilees 50:4 on disk states its own total: forty-nine jubilees, one week
  and two years, with forty years to come. 49 x 49 + 7 + 2 + 40 = 2450, the
  year its first verse carries.
- The seven shared events differ because the fathers' ages differ, not
  because the same ages are read another way.

## Impact

A reader on the timeline reaches the book in one tap, on the older-books tab,
with the book open. The reader is told plainly what the gap in years means.

## Decision

1. Each older book on the timeline is a link to the Scripture room. The tap
   names the book; the room opens on the older-books tab and the shelf opens
   that book, then clears the wish.
2. A wish for a book the shelves do not hold opens nothing and is cleared.
3. The timeline says why the counts part: different ages and a fifty-jubilee
   frame. On the same event both cannot be right, and the Word's stated ages
   stand. Jubilees is a witness to how some counted time, never a correction.

## Verification

- `older-books-shelf-render.test.jsx`: a wish opens Jubilees from the second
  shelf and is cleared; a plain mount opens no book; an unknown book opens
  nothing.
- `biblical-timeline-render.test.jsx`: the link carries the Scripture address,
  the tap stores the book, and the why line is on the screen.
- Not opened in the running app: the timeline sits inside a lesson. The
  live-site review after deploy covers the tap from end to end.
- re-review: 2026-12-18 — the tap walked on the live site.
