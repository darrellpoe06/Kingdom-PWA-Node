# DR-2533 — A lesson plays on like music, in a voice you download once

- **Status:** Accepted
- **Date:** 2026-12-29
- **Declared by:** Darrell
- **Extends:** DR-0656 (the voice can live on the device), DR-0718 (one file, nothing between sentences), DR-2426 (one voice, the one you picked), DR-2428, DR-2435, DR-2443

## Context

Reading a lesson in the installed app on his phone, he said that no matter what, it stops reading whenever he leaves the app. He asked for a voice a person can download once and keep, to pick any of them from the reader's own list, and for every user to have it, not only him.

## What was measured

- **The cause.** Two roads open a lesson. Opened from Learn, as nearly everyone does, it was given no voice at all: whatever was picked, it read in the phone's own, which Android silences off the screen. DR-1685, DR-1705, DR-2426, DR-2428, DR-2435 and DR-2443 each fixed the other road, with tests that passed. It was found by opening a lesson in a real browser the way a person does.
- The page reader has joined its sentences into one recording since DR-0718. The full-page lesson, which most lessons open in, never did: it handed the phone a new short sound every few seconds and needed the page awake each time.
- His account's saved pick is the System voice, read on the house's live records, so a phone voice was not the cause.
- "My voice", when it could not answer, fell to the phone's own voice, which Android silences off the screen.
- Six voices run on a device at 0.20 to 0.27 seconds of work for each second of speech, on one core here.
- A voice downloaded and then used with no internet did not speak: the part of the app that runs it had never been fetched.

## Decision

1. While the first sentence plays, the rest of the lesson is fetched and joined. From the second part on, the phone holds one recording of up to about ten minutes, then the next.
2. A new speed is heard at once and nothing is said twice. A phone that cannot join plays sentence by sentence, as before.
3. "My voice" that cannot answer is followed by our house voice, never first by the phone's own.
4. Six voices can be kept: Ryan, Amy, John, Norman, Bryce and Kristin. They are in the voice list of both pickers, with a shelf to hear, download, read in, or take each one off. No account is needed.
5. A voice counts as kept only when it has said a word on that device. The browser is asked never to clear it.
6. The voice is given where every road into a lesson meets. A check fails the build if a road opens a lesson any other way.
7. **A Way, from tonight.** Before a fix: walk in the way the person does and see it break; list every road to the thing; fix it where they meet. After: walk the same way and see it work. A record that says done is not proof. What works may always be made better, but an idea is tried for real before it replaces what works, and the gaps are looked for along the way, not at the end (his words, the same night).
8. Top on the reader reaches the top even when the page moves under it, and starts a playing lesson over.
9. A voice the house has not got yet is refused by name, so nobody hears one man under another's name. Its own kind reads meanwhile.

## Impact

Everyone who listens, in all five apps. Fetching a lesson ahead is about 2.4 MB in the light shape.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The side reader, the voice page and the lesson player | done |
| Every person | Signed in or out; walked as a person with no account | done |
| Not in the app yet | Black voices: these six are mostly white readers, and he said so. Our own people's voices, each with their own yes, trained on our tower | open: first blends for his ear; re-review: 2027-01-05 |
| Not in the app yet | The seven fuller voices he liked, which need more work than a phone gives | open: measure on the house box; re-review: 2027-01-03 |
| What was already there | System, man's, woman's, "My voice" and every phone voice stay | kept |
| What could be lost | A phone voice picked by name still stops off the screen | open: say so beside it; re-review: 2027-01-03 |
| Every road in | A browser that cannot keep a voice says so on its row | done |
| When it fails | A download that does not finish says so and keeps nothing | done |
| Who watches it | The lesson's own record now says when a part was joined, and why not | done |
| Signed in as them | Not yet heard on his phone with the app left for ten minutes | open: Darrell; re-review: 2026-12-31 |

## Verification

`voices-you-keep-and-a-lesson-that-plays-on.test.jsx`; the house voice's own self-test (58 checks); a walk in a real browser: no account, one voice downloaded, the internet off, his own lesson opened from Learn. It read in that voice, in parts of 6, 32 and 125 seconds, and went on with another tab in front. John, Norman, Bryce and Kristin were made from public domain recordings (their model cards, read 2026-12-29). Ryan's license question stays open in DR-2428.
