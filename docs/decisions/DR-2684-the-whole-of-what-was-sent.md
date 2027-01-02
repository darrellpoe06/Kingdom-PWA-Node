# DR-2684: A lesson is made from the whole of what was sent

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (the road every sent link takes; migration 0510)
- **Type:** fix
**Area:** `app/src/lib/research-create.js`, `infra/nas-research/`, `infra/nas-lesson-builder/lesson_staged.py`, `infra/supabase/migrations-auto/0510-the-whole-of-what-was-sent.sql`
**Asked for by:** Darrell, 2027-01-02, 8:28 AM
**Changes:** DR-1897 (a filed row holds at most 60,000 characters)
**Pairs with:** DR-1202 (a long piece is read in parts), DR-2341 (every source is kept; lessons redone), DR-2513 (L682)

## Context

"Why are the captions ending at that point?... Why would it end there if we say we can do as long as we want?" Lesson 682 says "The captions end at 40:00".

## What was measured

- The captions did not end. The video runs 2 hours 45 minutes and we hold every word of it, to 2:45:17.
- We cut it ourselves. `MAX_FILED_CHARS = 60000` cut each request where the research became a lesson request: about forty minutes of speech.
- 54 requests were cut, sent Nov 12 to Dec 29. 41 lessons were published from them. The lessons said "the captions end" as if the video had.
- The whole answer is kept for 50 of the 54. Nothing was lost.
- The next limits down the road were 400,000 characters, four hours, and, for the writer on our own tower, 192,000.

## Decision

1. **A request is filed whole.** It holds the longest answer the road can write.
2. **The road goes further:** a million characters and twelve hours, for captions, for our own transcription and for the reading.
3. **The requests still waiting are given the rest of their words** from the answer we kept.
4. **Lesson 682 is finished first,** from the whole of the video. The other published ones are finished after it, a few at a time, keeping what is taught and adding what was past the cut.
5. The list on a phone is as light as it was.
6. A limit of ours is never written as the end of somebody’s video.

## Impact

A long teaching is taught to its end.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Research door, a sent link, the email door, the redo | done |
| Every person | Whoever sends one; whoever reads one | done |
| Not in the app yet | The published lessons made from a cut request, after 682: 40 | open; re-review: 2027-01-05 |
| Not in the app yet | Four requests whose whole answer we do not hold: the links are read again | open; re-review: 2027-01-09 |
| Not in the app yet | Over about six hours, the writer on our own tower notes only the first 360,000 characters, and says so | open; re-review: 2027-01-16 |
| What was already there | Every gate, every source kept | kept |
| What could be lost | Nothing: a request keeps its first words, and only gains | done |
| Every road in | A link, a page, a recording | done |
| When it fails | The row says what is missing and where the whole is | done |
| Who watches it | The 0510 smoke and the test that the request holds all the road can write | done |
| Signed in as them | A new long video sent through the door | open; re-review: 2027-01-09 |

## Verification

A made-up transcript of over 200,000 characters is filed to its last word. The limit in the app is tested against the limit on the NAS, so one cannot fall behind the other again.
