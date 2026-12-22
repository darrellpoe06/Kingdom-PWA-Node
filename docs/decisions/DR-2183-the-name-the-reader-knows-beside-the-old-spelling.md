# DR-2183: The name the reader knows stands beside the old spelling

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B
**Type:** correction
**Area:** `app/src/lib/clear-names.js`, `speech-text.js`, `LessonExperience.jsx`, `ChurchLearn.jsx`, lessons L517 and L519
**Sent in by:** Darrell, 2026-12-22: "one of the lessons call Noah... Noe... we want clarity from Yahweh"
**Reserved:** `refs/heads/reserve/dr-2183` on origin.
**Pairs with:** DR-0076, DR-0098, DR-0210, DR-2107

## Context

L517 names Noah "Noe" in its own title and headings. The King James New Testament spells Old Testament names by way of the Greek: Noe, Elias, Esaias. A reader who does not know that meets a stranger in place of Noah.

## What was measured

- 40 such spellings. In every King James New Testament verse that holds one, the World English Bible on disk prints the name the map gives it.
- Hosanna, Isai and Saba were left out of the map: they are not old spellings of a known name.
- L517 said Noe in our own voice in its title, its big idea and all of its age versions.

## Impact

Every lesson that quotes a New Testament verse with an old spelling reads and sounds clearer. No stored quotation changes, so the verse gates hold as they were.

## Decision

1. In our own voice we say the known name. L517 is now As It Was in the Days of Noah. Its id and file name stay, so links and saved places hold.
2. A quoted verse keeps every letter, and the known name follows the old one in brackets: Noe [Noah].
3. The voice says only the known name.
4. The quotations themselves stay King James until Darrell chooses otherwise. The World English Bible, public domain and already in the reader, is the recommended plain-English text. `re-review: 2026-12-29`

## Verification

- `clear-names.test.js` checks every pair against both Bibles on disk, proves a wrong pair fails, and proves the verse is unchanged once the brackets are removed.
