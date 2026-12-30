# DR-2569 — Every word is heard

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2539 (the family's voices), DR-1131 (the voice is listened to, not assumed), DR-0794 (the voice speaks at the pace)

## Context

"Some of these voices don't enunciate the words appropriately to comprehend what exactly is being discussed... You should be able to use technology to measure our voice waves... so you can be able to identify and make it right."

## What was measured

Each of the twelve family voices read six hard sentences. A listening program (Whisper, on this machine) wrote down what it heard, and every word was compared.

| how it was heard | words heard right, twelve voices |
| --- | --- |
| as made | 99 to 100 of 100 |
| 1.5x | 97 to 100 |
| 1.5x with a room of people talking behind it | 90 to 99 |
| 2x | 77 to 95 |

- The words lost were the small ones: "for us", "a curse", "being made".
- One voice goes from 133 to 240 words a minute between sentences. The slowest voice, James, was the clearest at 2x.
- With a steady pace and the clearing sounds lifted, Anice at 2x went from 79 to 97, and in the noisy room from 92 to 98. The sound alone did little at 2x; the pace did the work there.

## Decision

1. Each sentence of a family voice is brought to one steady pace, 165 words a minute, before the listener's own speed. It is only ever slowed.
2. The sounds that tell words apart are lifted and the hum under them is lowered, the same for all twelve, whoever the voice belongs to.
3. A clip made before this is not handed out under this sound.
4. Whether a clip is babble is judged on how it was made, before it is slowed.

## Impact

A lesson in a family voice takes a little longer at each speed, and its words are there.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every reader that uses a family voice | done |
| Every person | All twelve voices | done |
| Not in the app yet | The same score for his own cloned voice and the six house voices | open: measured next; re-review: 2026-12-31 |
| What was already there | Every voice, speed and pitch | kept |
| What could be lost | A sentence already kept on a phone keeps its old sound until it is read fresh | open; re-review: 2027-01-03 |
| Every road in | The reader, the lesson's player, a saved lesson | done |
| When it fails | A clip that cannot be measured is left as it was made | done |
| Who watches it | The server's own selftest in CI; `voice-clarity-witness` for the house voice | open: the twelve join it; re-review: 2027-01-06 |
| Signed in as them | Darrell, listening | open: Darrell; re-review: 2027-01-02 |

## Verification

By making and listening to the sentences through the very code the house runs.
