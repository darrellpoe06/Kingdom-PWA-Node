# DR-2647: Every library is counted, and the front page says all of it

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A
- **Type:** bug
**Area:** `library-counts.mjs`, `learn-shelf.js`, `PublicWelcome.jsx`, `LoveCornerHome.jsx`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 11:03 AM Central: “We have more than 45 courses.”
**Pairs with:** DR-0121 (counts are counted), DR-2459 (the shelf)

## Context

The front page said 45 courses and 1,213 lessons, “counted live, right now”.

## What was measured

| library | courses | lessons | on the page before |
| --- | --- | --- | --- |
| Learn | 51 | 1,369 | 45 and 1,213 |
| TLC Therapy | 33 | 107 | no |
| Poe Properties Academy | 5 | 26 chapters | no |
| Children’s storybooks | 3 books | | no |

The six left out are The Eternal Algorithms. They are made from two other courses, so they were not on the list that was counted. The search already had them.

## Decision

1. **Count what opens, not one list.** Learn’s number is the same one the search holds.
2. **Every app’s library is counted from itself** when the app is built, and the page says here and in all our apps.
3. **The words are true:** it is counted each time the app is updated, not “right now”.
4. **A test fails the build** when the page, the search and the libraries do not agree.

## Impact

89 courses, and the number moves by itself when one is added.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The front page’s last card and the church home’s lessons tile | done |
| Every person | A visitor first; everybody sees the same number | done |
| Not in the app yet | The menu’s course search does not list the six yet; Learn’s own search does | open; re-review: 2027-01-04 |
| What was already there | The count of lessons by the same rule | kept |
| What could be lost | A library that cannot be counted is left out, never guessed | done |
| Every road in | Each app’s own library | done |
| When it fails | The build stops | done |
| Who watches it | `every-library-is-counted.test.js` | done |
| Signed in as them | The line read on the live page | open; re-review: 2027-01-02 |

## Verification

`every-library-is-counted.test.js`; `public-welcome.test.jsx`.
