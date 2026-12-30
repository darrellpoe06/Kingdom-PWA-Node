# DR-2542 — One lesson in the older reader is one lesson

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-1662 (every function in the new look), DR-1664 (the new look is on for everyone)

## Context

"I was in the reader in my previous lesson and I went out of it; when I opened my new lesson, it was weirdly in the reader already, and it was in the old reader."

## What was measured

A lesson the new look cannot open, or its full page, was handed to the older reader by switching the whole of Learn to the older look. Nothing switched it back. Every lesson after it opened there until the app was loaded again.

## Decision

1. The older reader is for that one lesson. The next lesson opens in the new look, and so does going back to the list.
2. Somebody who chooses the older look by its own button keeps it.
3. A lesson still opens the way the reader last used one (DR-1808).

## Impact

Learn only. Nothing kept changes.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every road to a lesson asks one place | done |
| Every person | Signed in or not | done |
| Not in the app yet | A walk of every tab, new and returning, timed | open; re-review: 2026-12-31 |
| What was already there | The older look and its button | kept |
| What could be lost | Nothing | checked |
| Every road in | List, Continue, Latest, a link, a shared card | done |
| When it fails | A lesson the new look cannot open still opens | done |
| Who watches it | `the-new-look-comes-back.test.jsx` | done |
| Signed in as them | On his phone | open: Darrell; re-review: 2026-12-31 |

## Verification

Five tests of the way there and back; the nine test files that know how a lesson opens pass.
