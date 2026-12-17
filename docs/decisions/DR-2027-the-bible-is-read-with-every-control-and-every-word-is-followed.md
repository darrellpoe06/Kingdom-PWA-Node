# DR-2027 — The Bible is read with every control, and every word is followed

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture (Bible reader, voices reader) / the app reader's follow-along
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-0138, DR-0264, DR-0265, DR-0653, DR-1575, DR-1753, DR-0076

## Context

Darrell, 2026-12-17, from the Bible on his phone: the reader has stop and play
only and should carry on through chapters; the highlight jumps past words the
voice reads; and the voices reader (Jeremiah 24 on screen) is slow.

## What was measured

- `BibleReader.jsx` spoke the chapter through a plain reader of its own, one
  button. The app reader the lessons use (pause, back, next, speed, window,
  lock screen, hands-free next piece) never received the chapter.
- `ScriptureLibrary.jsx` registered its study reading from every tab.
- With the house voice, `TTSControl.jsx` lit one sentence per piece and no
  word: the clip has no word timings, and only the device voice's word marks
  moved the word highlight.
- `use-cast-read.js` (the voices reader) set no rate, so it always spoke at
  1x whatever speed the device holds (DR-1575); it had no pause, no step, no
  report of where the voice was, and it ended with the chapter.

## Impact

The Word was the one reading without the reader's controls, and the default
voice left the eye nothing to follow inside a sentence.

## Decision

1. **The chapter is the app reader's reading.** The Bible reader registers
   each loaded chapter (owner per chapter, mapped to the verses' own element)
   and its Listen button asks the one reader for it. `next` turns to the
   following chapter and into the next book, to the end of Revelation.
2. **The study reading registers only on the study tab.**
3. **The house voice lights each word.** The clip queue reports how far
   through each piece the audio is; the word is found from that fraction over
   the sentence's letters, with a breath at punctuation. It only moves forward.
   This is a pace estimate, not a timing from the audio itself.
4. **The voices reader holds its reading:** pause and resume, back and next
   by verse, the device's one speed heard at once, the verse and word lit and
   kept in view, and it reads on into the next chapter until Stop.

## Verification

- `bible-read-target.test.js`, `bible-reader-render.test.jsx` (Listen asks
  the reader; `next` registers Genesis 2), `the-house-voice-lights-each-word`,
  `the-voices-reader-has-its-controls` (seven cases on a hand-driven synth).
- In Chromium at 390x844 against the dev build with a test voice: Listen read
  Genesis 1 to 11 by itself, verse numbers unspoken, the bar showing Back,
  Pause, Next and Window; the voices reader paused, stepped, took 2x at once,
  lit verse and word, and read on to Genesis 20. No page errors.
- Not yet heard on a phone. re-review: 2026-12-19, live site: word pace on
  the real house voice, and Android's device voice, which may give no marks.
