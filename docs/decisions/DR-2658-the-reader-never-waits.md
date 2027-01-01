# DR-2658: The reader never waits for a voice to be made

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (the reader on every screen, and the house voice machine)
- **Type:** fix
**Area:** `app/src/lib/family-voice-ready.js`, `lesson-audio-voice.js`, `chosen-voice-narrator.js`, `use-read-aloud.js`, `infra/nas-voice-lite/voice_lite_server.py`
**Asked for by:** Darrell, 2027-01-01, 2:35 and 2:38 PM
**Pairs with:** DR-2539 (the family’s voices; this amends its "a first reading may pause"), DR-2533, DR-0653, DR-0654

## Context

At 1.5x his reader read a paragraph, stopped about six seconds, and read the next. "Make it work the way it was working. Make it work right."

## What was measured

- The house’s own record of his reading: a family voice took about 11 seconds to make each 5 seconds of speech at 1.5x. So every sentence was waited for.
- Our man and woman make a 7-second sentence in 1.35 seconds, with 0.2 second of quiet at its end: no wait.
- Every speed was made again from nothing, so a change of speed threw away what was made.
- The same lesson in a timed test: 6.0 seconds between sentences before, under 0.05 after.

## Decision

1. **The house is asked before the first word** what it already has of this reading. If the family voice can keep up even at 2x, it reads.
2. **If not, our own man or woman reads all of it, straight through,** and one line says so and about how long until the family voice is ready. The voice never changes in the middle.
3. **The house makes the family voice meanwhile,** the newest lesson first, one at a time, behind anybody who is listening.
4. **One recording serves every speed.** It is made once at normal speed; the others are made from it in a moment, at the same pitch.
5. **The question never holds a reading** longer than four seconds. With no answer, ours reads; a reading kept on the phone still plays in its own voice.

## Impact

Every voice stays on the list. A lesson goes straight through the first time, and is in the family’s voice after that.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Lessons, the Bible, trivia, every page that reads aloud | done |
| Every person | Everybody, in all five apps | done |
| Not in the app yet | The newest lessons made in the family’s voices before anybody opens them | open; re-review: 2027-01-08 |
| Not in the app yet | Timed on the house machine after it takes this | open; re-review: 2027-01-01 |
| What was already there | All twelve family voices, every speed, what is saved on a phone | kept |
| What could be lost | Nothing | done |
| Every road in | Play, the floating player, a saved reading | done |
| When it fails | Ours reads, and it says why | done |
| Who watches it | `the-reader-never-waits.test.js`; the house’s own record of each sentence | done |
| Signed in as them | A lesson at 1.5x in a family voice on his phone | open; re-review: 2027-01-02 |

## Verification

`the-reader-never-waits.test.js`: 8 tests; the timed one gave 6.0 seconds before the change. `voice_lite_server.py --selftest` on Python 3.8.
