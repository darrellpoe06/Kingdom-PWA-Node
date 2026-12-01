# DR-1753: One voice in the lesson, on and off the screen

**Date:** 2026-12-01
**Status:** Accepted (shipped and proven in tests; heard on his phone is the open check, below)
**Tier:** B (reader behaviour; no schema, no money, no new door)
**Type:** fix (DR-0219 SHOULD/ARE)
**Area:** `app/src/lib/chosen-voice-narrator.js`, `app/src/components/learn-studio/LessonExperience.jsx`, `app/src/lib/read-target.js`, `app/src/components/ChurchLearn.jsx`, `app/src/components/TTSControl.jsx`, `app/src/__tests__/one-voice-in-the-lesson.test.jsx` (new)
**Pairs with:** DR-1685 (its "one voice across both looks" item, `re-review: 2026-12-01`), DR-1729 (one voice at a time), DR-1482, DR-0702 (read doors), DR-0627 / DR-0654 (background audio), DR-0076

## Context

Darrell 2026-12-01, two screenshots of one lesson in the new look: *"Don't work properly!!! With the reader?! Read this lesson?! ... nothing here."* Then: *"When the reader stops... then the one with a man's voice works... or else only the woman's."* Then: *"The main reading button. Does not keep reading when leaving the screen like the reader button bottom right... fix it!!!!"*

## What was measured

**SHOULD** (DR-1482, DR-0702, DR-0627): one lesson, one voice, one place. The page's Read Aloud offers "Read this lesson" and drives the lesson's own reading. The reading keeps going off the screen.

**ARE**, traced in the code:
1. `LessonExperience` registered no read target, and `ChurchLearn`'s classic door (`doorId`) stayed registered under the new look, its `open` pointing at the old guide. So the panel offered only "Read this page" and said **Ready** while the player spoke.
2. For the System pick (and for no pick at all), the page reader speaks the house reading voice (`/voice-lite`, a man: `use-read-aloud.js` `usesNasVoice`). The new look's narrator gave every non-person pick the phone's Web Speech voice (a woman). Since DR-1729 the two cannot speak at once, so one silenced the other: the man's voice only "worked" once the lesson player stopped.
3. Web Speech stops when the page is hidden (`background-audio.js` header, corrected 2026-09-24). The page reader plays real clips and holds a silent media session; the lesson player held none.

## Impact

In the new look, the System pick (the default) reads in the same house voice the page reader uses. The panel's main button reads this lesson in this player, from its place. The panel says "Reading this lesson in its player" rather than "Ready". The reading holds the background media session and lock-screen controls, so it keeps going off the screen while the house voice answers. A phone-voice pick is unchanged.

## Decision

1. **The house voice in the lesson player.** `liteClipFor` asks `/voice-lite` on the page reader's own road: spoken form, gender, pace, first-piece timeout, a busy 503 asked again, a miss marked. A miss hands over to the phone voice from that sentence, with `liteVoiceReasonText` saying why.
2. **The lesson is the panel's "this lesson".** `LessonExperience` registers a read door (`open` = this player's Play) carrying `playing` and `stop`. `read-target.js` keeps both fields. The classic door stands down while the new look is shown.
3. **Off the screen.** `createCloneNarrator` claims `createBackgroundAudio` inside the tap, mirrors playing and paused to it, wires its lock-screen controls, and releases it at the end. This holds for the house voice and the person voice alike.
4. **A record's INDEX row is spaced, not hashed** (`scripts/ai-usage-ledger.mjs` `placementIndex`). This record's own row took the live table to 745 rows, where FNV-1a mod the slot count put 29 of 200 consecutive numbers side by side and `two-decisions-merge-without-a-conflict` went red; any next-row PR would have. `DR-n` ids now step by the golden ratio: 0 adjacent pairs at every size from 50 to 5,000 slots. Ledger ids keep FNV-1a.

## Verification

- `one-voice-in-the-lesson.test.jsx`, 8 cases: the house road and its retry, the miss line and the hand-over, the background session from tap to end, the lesson registered as "this lesson" with `open` playing this player and `playing` true while it speaks, the registry fields, the door gate and the status line.
- **Proven to catch:** with each of the five changed sources at `origin/main`, its cases fail (6, 1, 2, 1 and 1 failures respectively).
- The placement case sweeps 100 to 3,000 rows; with `main`'s hash it and today's slot case both fail.
- 60 neighbouring suites (677 tests) pass: Learn, the reader panel, lesson experience, read-target and DR-1729's floor. Two pins were updated for the intended change: the System pick is no longer the phone voice, and the panel's status line.
- **Not yet observed:** heard on his phone. It counts as done when the lesson player speaks in the man's voice and keeps going with the screen off. `re-review: 2026-12-03`.
