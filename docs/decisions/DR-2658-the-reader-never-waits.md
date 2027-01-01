# DR-2658: The reader never waits for a voice to be made

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (the reader on every screen, and the house voice machine)
- **Type:** fix
**Area:** `app/src/lib/family-voice-ready.js`, `lesson-audio-voice.js`, `chosen-voice-narrator.js`, `use-read-aloud.js`, `infra/nas-voice-lite/voice_lite_server.py`
**Asked for by:** Darrell, 2027-01-01, 2:35, 2:38 and 2:48 PM
**Pairs with:** DR-2539 (the family’s voices; this amends its "a first reading may pause"), DR-2533, DR-0653, DR-0654

## Context

At 1.5x his reader read a paragraph, stopped about six seconds, and read the next. "Make it work the way it was working. Make it work right." At 2:48, of his own voice: "that one still is kind of stuttering. It ain’t really doing what it was doing before."

## What was measured

- The house’s own record of his reading: a family voice took about 11 seconds to make each 5 seconds of speech at 1.5x. So every sentence was waited for.
- Our man and woman make a 7-second sentence in 1.35 seconds, with 0.2 second of quiet at its end: no wait.
- His own voice, 2:46 to 2:49 PM: 3.9 seconds to make 2.9 of speech, 6.0 to make 4.5, with the machine 84% idle. One sentence was made at a time; his whole recording went up again with each; the house’s chores ran ahead of the voice; ten sentences were kept ready.
- Two sentences made together take 3.5 seconds for 8.4 of speech; one alone takes 3.0 for 4.2.
- Every speed was made again from nothing, so a change of speed threw away what was made.
- The same lesson in a timed test: 6.0 seconds between sentences before, under 0.05 after.

## Decision

1. **The house is asked before the first word** what it already has of this reading. If the family voice can keep up even at 2x, it reads.
2. **If not, our own man or woman reads all of it, straight through,** and one line says so and about how long until the family voice is ready. The voice never changes in the middle.
3. **The house makes the family voice meanwhile,** the newest lesson first, one at a time, behind anybody who is listening.
4. **One recording serves every speed.** It is made once at normal speed; the others are made from it in a moment, at the same pitch.
5. **The question never holds a reading** longer than four seconds. With no answer, ours reads; a reading kept on the phone still plays in its own voice.
6. **A person’s own voice is made two sentences at a time,** 80 are kept ready, and they join into one recording as the house voice’s do. The recording goes up once; after that only its mark does.
7. **Whoever is listening comes first.** The voices run ahead of the house’s chores, and nothing is made ahead while somebody is being read to.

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

`the-reader-never-waits.test.js`: 10 tests; the timed ones gave 6.0 seconds (family) and over 0.9 (his own) before the change. `voice_lite_server.py`, `nas_clone_server.py` and `voice_forwarder.py` `--selftest` on Python 3.8.
