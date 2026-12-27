# DR-2428 — Our own voice reads on every phone, man or woman, with no internet once it is kept

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0656 (the voice can live on the device), DR-2426 (one voice, the one you picked), DR-1482

## Context

He said that sometimes a man's voice cannot be heard because of Android, and that these nuances are ours to work around. He asked whether we are using the newer way of building that runs inside the browser itself, and whether people will have the man's or the woman's voice with no internet, easily.

## What was measured

- Chrome on Android hands a page one voice for a language, with no man or woman to it. No list of ours can find a man there.
- Our own two voices already ran inside the browser (DR-0656), but the page reader used them only as a backup and only at normal speed, the lesson player never asked, and only the man's was kept on wifi.
- A kept voice is about 77 MB to 85 MB, one time (84.9 MB received in DR-0656's run).

## Impact

Everyone who listens, most of all on Android, signed out, or with no signal.

## Decision

1. Both players ask one shared piece, `device-voice-piece.js`, for our man or woman, at any speed the reader offers. The model itself is asked for the speed, so nothing is stretched.
2. The house server is asked first. If it cannot answer, the same voice kept on the device reads on. A device that has it does not wait on a server it cannot reach.
3. **One button, beside the voice you picked,** keeps it: "Keep the man's voice on this device", with its size said first. It is in the voice page, and in a lesson whenever the lesson has something to say about its voice. When kept, it says so.
4. On wifi the picked voice keeps itself, the woman's the same as the man's. On cellular nothing downloads without a tap.
5. A device slower than its own speech stands down for that session, as before.
6. The voice picked while a lesson is open is the voice the next play uses.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The man's voice was trained on recordings licensed for non-commercial use (CC BY-NC-SA 4.0, DR-0656). That question was due 2026-10-02 | Darrell, with agent | open: find a man's voice with a license that allows business use, and let him choose; re-review: 2027-01-05 |
| How fast it speaks on his own phone has not been measured | Darrell | open: one lesson in airplane mode after the voice is kept; re-review: 2027-01-03 |

## Verification

`our-own-voice-on-every-phone.test.jsx`, and every voice, reader and lesson-player suite.
