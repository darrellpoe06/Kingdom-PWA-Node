# DR-2360 — The Word in our now tongue: one press under a verse tells what an old word means today

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell (21:04 CT, with Holy Ghost highlighted in a lesson)

## Context

Darrell stopped on Holy Ghost in Matthew 1:18 and asked for it to be weighed by how we hear it in our now tongue. The lessons quote the King James, whose words are never changed (DR-0076). Some of those words have moved since 1611, and a reader had no help with them where he was reading.

## What was measured

- KJV on disk: Holy Ghost 90 times, holy Spirit 7, ghost by itself 19 and all of them someone dying. WEB: Holy Ghost 0.
- Matthew 14:26: the KJV says It is a spirit, the WEB says It’s a ghost. The two words changed places.
- While landing this, `format-guard` was found cutting a full copy of the repository to one commit on every run, so other branches refused to merge main.

## Impact

Every lesson that quotes one of these verses gains the help at once, for every age, with the verse itself untouched.

## Decision

1. `NowTongue.jsx` puts one press under a quoted verse that holds a moved word: Holy Ghost, ghost, charity, quicken, espoused. It gives the meaning in our words, then the same verse from the World English Bible, fetched word for word.
2. The King James text is never altered and stays first.
3. The help is not read aloud in the middle of the lesson.
4. `format-guard` trims only a copy that is already trimmed.

## Gaps

| Where | Before | After |
|---|---|---|
| A verse with a moved word | no help where it is read | one press gives the meaning and the WEB verse |
| Words covered | none | five; more old words are open; re-review: 2027-01-07 |
| Full copies of the repository | cut to one commit by the format check | left whole, with a test that catches it |

## Verification

`the-word-in-our-now-tongue.test.jsx`, `format-guard.test.js`, and the lesson tests that render verses.

Numbered DR-2360 on 2026-12-25: this record and Lesson 624's both landed as 2350, and this one landed second.
