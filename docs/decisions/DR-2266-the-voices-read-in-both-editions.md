# DR-2266: Yahweh's voices are red in the World English Bible too, and the KJV's slips are corrected

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (static Scripture marks and one reader; no table, grant or policy)
**Type:** feature
**Area:** `scripts/build-scripture-voices-web.mjs`, `build-scripture-voices.mjs`; `app/public/bible/voicesweb/`, `voices/`; `app/src/lib/scripture-voices.js`, `scripture-voice-cast.js`, `scripture-theme-scan.js`; `app/src/components/BibleReader.jsx`
**Sent in by:** Darrell, 2026-12-23, over Matthew 24 in the World English Bible, where the red-letter view said to switch to the KJV: "We need the parameters we have for KJV... the red letter etc..."
**Reserved:** `refs/heads/reserve/dr-2266` on origin.
**Extends:** DR-1103 (Yahweh's voices in red), DR-0099 (red is the Godhead's own)

## Context

A red mark is a stretch of one Bible's exact words, so the KJV's marks fit no other text.

## What was measured

- The public-domain WEB's own publisher marks the words of Jesus (`<wj>`), 2,059 verses of our text.
- The matching used for the other voices was run on the words of Jesus, where the answer is known: all of what it colored was right (100.0%), and it found 99.5% of His words.
- 5,362 of the 5,402 KJV verses with a voice carry over. The other 40 stay plain, most in Jeremiah and Ezekiel.
- **The KJV set was wrong in 17 verses.** Its source marked whole verses as Jesus where the narrator, the centurion's friends or Simon the Pharisee speak (Luke 7:1-8 and 36-39; Mark 8:22-25; Matthew 24:1), took in the narration of nine more, and missed two.

## Impact

A reader in modern English had no red letters. A reader of the KJV saw other men's words in the color kept for Him.

## Decision

- **Both editions show the voices, the legend and the dramatized read.**
- **Nothing is attributed anew.** Jesus' words are the publisher's marks. The Father, the Spirit, the adversary and the rest are the speakers already settled on the KJV verse, set to the WEB's own quotation marks. A prophet's "says Yahweh" stays plain.
- **The KJV's slips are corrected by hand in its builder**, verse by verse, and the WEB is the second witness.
- **Where the KJV set gives a verse to the Father** (Revelation 21:5-8), the WEB says the same.
- **Yahweh's Patterns learn the WEB's forms** of the same words: redeems, savior, believes.
- **Every voice color has a lighter self for the dark themes.** The red measured about 2.6:1 there; all six now clear 4.5:1.
- The text of both Bibles is untouched.

## Verification

- `the-voices-read-in-both-editions.test.js` checks every mark in all 66 books against the shipped WEB, and the corrected verses in both.
- Both builders refuse a source whose sha256 is not the one that was read.
