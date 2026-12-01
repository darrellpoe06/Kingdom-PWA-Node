# DR-1753: One voice in the lesson, on and off the screen

**Date:** 2026-12-01
**Status:** Accepted (the panel side shipped and proven in tests; the voice and screen-off parts are DR-1705)
**Tier:** B (reader behaviour; no schema, no money, no new door)
**Type:** fix (DR-0219 SHOULD/ARE)
**Area:** `app/src/components/learn-studio/LessonExperience.jsx`, `app/src/lib/read-target.js`, `app/src/components/ChurchLearn.jsx`, `app/src/components/TTSControl.jsx`, `app/src/components/LessonRemote.jsx` (new), `app/src/__tests__/one-voice-in-the-lesson.test.jsx` (new)
**Pairs with:** DR-1705 (the house voice and screen-off session in this player), DR-1757 (record spacing), DR-1685, DR-1729, DR-0702 (read doors), DR-0076

## Context

Darrell 2026-12-01, two screenshots of one lesson in the new look: *"Don't work properly!!! With the reader?! Read this lesson?! ... nothing here."* Then: *"When the reader stops... then the one with a man's voice works... or else only the woman's."* Then: *"The main reading button. Does not keep reading when leaving the screen like the reader button bottom right... fix it!!!!"*

## What was measured

**SHOULD** (DR-1482, DR-0702, DR-0627): one lesson, one voice, one place. The page's Read Aloud offers "Read this lesson" and drives the lesson's own reading. The reading keeps going off the screen.

**ARE**, traced in the code:
1. `LessonExperience` registered no read target, and `ChurchLearn`'s classic door (`doorId`) stayed registered under the new look, its `open` pointing at the old guide. So the panel offered only "Read this page" and said **Ready** while the player spoke.
2. For the System pick (and for no pick at all), the page reader speaks the house reading voice (`/voice-lite`, a man: `use-read-aloud.js` `usesNasVoice`). The new look's narrator gave every non-person pick the phone's Web Speech voice (a woman). Since DR-1729 the two cannot speak at once, so one silenced the other: the man's voice only "worked" once the lesson player stopped.
3. Web Speech stops when the page is hidden (`background-audio.js` header, corrected 2026-09-24). The page reader plays real clips and holds a silent media session; the lesson player held none.

## Impact

The panel's main button reads this lesson in this player, from its place, and the panel says "Reading this lesson in its player" rather than "Ready". The house voice in the player and the screen-off session landed the same morning as DR-1705 (#2967), which this record defers to.

## Decision

1. **The house voice and off the screen: DR-1705.** This branch built both (a `/voice-lite` clip road and a background session in `createCloneNarrator`); DR-1705 merged first with a broader version (saved clips first, next/previous on the lock screen). Its narrator is taken whole; nothing of this record's version of those two remains.
2. **The lesson is the panel's "this lesson".** `LessonExperience` registers a read door (`open` = this player's Play) carrying `playing` and `stop`. `read-target.js` keeps both fields. The classic door stands down while the new look is shown, and the panel's status line names the player while it speaks.
3. **One reading, two remotes.** Darrell, the panel open over a paused lesson: *"Which reader?!!! Or do either one work and won't undermine each other... keeping all functions for both... integrated."* The lesson's player is the one voice; the panel is its second remote. While the player holds the lesson (playing or paused), the panel shows pause or resume, stop, back, next and top, each calling the player (`LessonRemote.jsx`), and says "Paused — this lesson in its player". With nothing held, the panel reads the page as before. The lesson's own buttons stay.
4. **Record spacing: DR-1757.** This branch's own INDEX row hit the 745-row clustering; DR-1757 merged the golden-ratio fix first and is taken, and #3002 retired the stale case that briefly contradicted it. Nothing of this branch's own spacing change remains.

## Verification

- `one-voice-in-the-lesson.test.jsx`, 6 cases: the lesson registered as "this lesson", played, then cleared; the registry fields; the remote on the real player (idle, playing, pause to paused, resume, next asks the voice again); each remote button calls the player and Resume replaces Pause; a text target never takes the panel; the wiring. With `LessonExperience.jsx`, `read-target.js` or `TTSControl.jsx` reverted, one case fails each.
- `two-decisions-merge-without-a-conflict` and `ledger-adds-off-the-tail` pass as on `main` (#3002).
- 61 tests across the five touched suites (before the remote) pass, including DR-1705's narrator suite.
- **Not yet observed:** the panel's "Read this lesson" on his phone. `re-review: 2026-12-03`.
