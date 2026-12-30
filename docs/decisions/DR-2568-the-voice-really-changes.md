# DR-2568 — The pitch changes a recorded voice

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-0801 (every voice keeps its own pitch), DR-0794 (the voice speaks at the pace), DR-2533 (our own voices)

## Context

"The voice does not change when you click on high, low, or medium... None of that works in this sidebar on the reader. Again, I asked you to verify and validate that all these things worked... You stated it was."

## What was measured

He was right, and it had not worked since the day it was made (2026-10-07).

- The setting reached one place: the phone's own speech engine. His voice, the family's and the house's man and woman are recordings, and nothing on their road read it. The lesson's own player never read it for any voice.
- The test that said it worked watched the phone's engine and the button. It never listened to a recording.
- His own recording, before: 90 Hz at every step. After: Deepest 78, Deeper 83, Natural 90, Lighter 99, Highest 110. A woman's: 168, 189, 209, 233, 261. Same length, same speed.
- Thirty seconds of voice is changed in about a third of a second here; a phone will be slower.

## Decision

1. A recorded piece is changed on the device before it is played. Only the pitch moves: the words take the time they took, so the lit sentence, the speed, the joined file and the lock screen are as they were.
2. Pressing a step while it reads goes on from the same word in the new sound. Paused stays paused.
3. Each change is made from the recording itself, never from the last change, and nothing is asked of the voice twice. A lesson saved on the phone changes with no signal.
4. The steps are smaller than the phone engine's own, so the voice stays a person.
5. A piece that cannot be changed plays as it was recorded.
6. Natural adds nothing to the road.
7. The test measures the pitch of the sound that is handed to the player.

## Impact

The page reader and the lesson's own player, for every voice in the list.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The reader's panel, its rail, the lesson's player | done |
| Every person | Every voice: his, the family's, the house's, the phone's | done |
| Not in the app yet | A score for how clearly each voice says its words | open: next, asked 12:08 today; re-review: 2026-12-31 |
| What was already there | Speed, saving, joining, the highlight | kept, and their tests pass |
| What could be lost | A reading that stops while the sound is changed | what is playing goes on until the new one is ready |
| Every road in | The clone, the house voice, the saved lesson, the voice kept on the phone, the studio's one clip | done |
| When it fails | It plays as recorded | done |
| Who watches it | `a-recorded-voice-really-changes.test.js` | done |
| Signed in as them | Darrell on his phone with his own voice | open: Darrell; re-review: 2027-01-02 |

## Verification

By measuring the pitch of real recordings on every step, and of what the player holds while it reads, is paused, and goes on.
