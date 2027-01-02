# DR-2697: Somebody is here, so the update waits, and it is measured

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A (when the app's own restart happens; nothing is dropped, only moved)
- **Type:** fix
**Area:** `app/src/lib/somebody-here.js`, `sw-update.js`, `intake-guard.js`, `reading-clock.js`, `StudyQuiz.jsx`, the other tests, `QualityThroughput.jsx`
**Asked for by:** Darrell, 2027-01-02, 11:26 and 11:27 AM Central
**Extends:** DR-0748 (words coming in), DR-1130 (using the app), DR-1503 (an update waiting on a reading), DR-0781 (the server is asked)
**Pairs with:** DR-1808 (the lesson opens as it was left), DR-2654 (who really reads), DR-2536 (where it broke)

## Context

He was one question from the end of a test when the app restarted. “I’ve clicked on multiple questions and answered them... How is that not measured and known?” On 2026-10-10 he had already decided it: an update “should be a choice... so the users can finish without failing their process at that moment.”

## What was measured

A new version finished going out at 11:21 AM; the app restarted minutes later. Read in the code:

1. **Two roads restart the app.** The worker’s road waits for every sign of somebody. The look at the server every ten minutes (DR-0781) asked about a reading aloud and nothing else. Once the first road had waited, no worker was left waiting, so the second restarted the app under his hands. DR-1503 saw this road and closed it for a reading only.
2. **“Using the app” ended 45 seconds after the last touch.** Thinking over a question is longer than that.
3. **No test told the app it was being taken,** and its answers were only on the screen, so a restart lost them.
4. **Nothing counted it.** A restart was journaled as the app healing itself.

## Decision

1. **Both roads ask the same question:** is anybody here, by any sign.
2. **The signs, strongest first:** a test with an answer in it and not finished (held with no end, as an unsent recording is); a lesson open and touched, scrolled or read aloud in the last half hour; then the signs already known.
3. **A test’s answers outlive a restart** of any kind: the lesson’s test in both places, the kids’ and the storybooks’, the client lessons’ and the Academy’s.
4. **Two numbers on the Quality board.** *Taken away from somebody in a lesson or a test*: a start that finds one still open, whatever caused it, with how many were answered and why. It must be 0. *Updates that waited for somebody*, and what it is waiting for right now.
5. **Whoever runs the app is told,** on Users and usage, where it broke: “Restarted during a test”. The place only, never an answer.
6. The update is still offered by the dot the whole time. A tap is the person’s own.

## Impact

Everybody, in every app. An update can land later than before: when the lesson is closed, or half an hour after it was last touched.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every lesson and every test that is graded | done |
| Every person | Every age, signed in or not | done |
| Every road in | The worker, the look at the server, a part out of date | done |
| What was already there | Every sign that already held the app, and the tap to update | kept |
| What could be lost | A phone that closes the whole app drops the half-done test | open; re-review: 2027-01-09 |
| When it fails | A phone that keeps nothing still holds the update; only the count is missing | done |
| Who watches it | `somebody-is-here.test.jsx`; the two numbers | done |
| Not in the app yet | A half-written form outside a text box holds only 45 seconds | open; re-review: 2027-01-09 |
| Signed in as them | Darrell, in a test, with the next version going out | open; re-review: 2027-01-03 |

## Verification

`somebody-is-here.test.jsx` replays it: two of three answered, the server ahead, no restart until the last answer. With the old question put back, three of its cases fail. The update suites stay green.
