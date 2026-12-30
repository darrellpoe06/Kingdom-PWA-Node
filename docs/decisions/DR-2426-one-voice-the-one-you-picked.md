# DR-2426 — One voice, the one you picked, in every reader

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0138 (men heard as men, women as women), DR-0654 (one reading, one voice), DR-1482 (never a different voice unasked), DR-1498, DR-1705

## Context

Some readings came in a man's voice and some in a woman's, without anybody choosing. He asked for total control, for himself and for every user.

## What was measured

- The page reader took the System voice for a woman. The lesson player took the same System voice for a man. Two lines of code disagreed; the house server's own default is the man.
- When a sentence did not come, the page reader waited (DR-1482). The lesson player went on in the phone's default, whatever that was.
- The children's stories, quiz answers and study pages never looked at the pick. Neither did the narrator in the Bible's many-voice reading.
- Nowhere could a person simply pick a man or a woman.
- The "sound of this voice" buttons did nothing when the phone read the System voice: a neutral pitch always won.

## Impact

Everyone who listens, signed in or not. A person who had the System voice on the page reader now hears the man there; the woman is one tap away.

## Decision

1. One file answers whose voice reads (`lib/whose-voice.js`). Every reader asks it.
2. The House voice is the man's unless the woman's is picked. "Man's voice" and "Woman's voice" are two buttons over the full list. Every voice that was in the list is still there.
3. A lesson keeps the kind of voice it began in. A sentence that does not come is asked for again. If the phone has a voice of that kind it goes on; if not, the lesson waits, says why, and goes on only when play is pressed.
4. On a phone with no man's voice, the man's pick reads lower.
5. The people of the Bible are still heard as men and women when that reading is chosen. The narrator is the voice you picked.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Children's stories and quiz answers use the phone's own voice of the picked kind, not the house's recorded voice | agent | open: give them the house voice; re-review: 2027-01-05 |
| When My voice cannot answer in a lesson, the phone reads next, not the house voice | agent | open: put the house voice between them; re-review: 2027-01-05 |
| Lessons saved on a device in the woman's voice are not used by the man's pick | agent | open: say so on the saved list; re-review: 2027-01-05 |
| Nobody can hear it from here | Darrell | open: asked of Darrell 2026-12-29, only his phone can show it; one listen on his phone; re-review: 2027-01-05 |

## Verification

`one-voice-the-one-you-picked.test.jsx`, and every voice, reader and lesson-player suite.
