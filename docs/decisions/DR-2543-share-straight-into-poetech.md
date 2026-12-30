# DR-2543 — Share straight into PoeTech

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-1172 (Research), DR-1635 (a link is all it takes)

## Context

"I want to be able to push these links directly to the research tab. That'll then create a lesson or create features in a lesson. So if I push here, I want to be able to do that." Until now he copied a link, opened the app, found Research and pasted.

## What was measured

None of our five apps told the phone it takes anything, so none was in the phone's Share sheet.

## Decision

1. PoeTech is in the phone's Share sheet for links, words and pictures.
2. A link or words open Research with the box filled and "A lesson" ticked. One tap sends it; features can be ticked first.
3. Pictures are shown, with a box for a few words, and go as feedback with one tap.
4. What is shared stays on the phone until he presses Send. If the app asks him to sign in or unlock first, it is still there after.

## Impact

A phone learns this from the installed app's own description, which Android checks about once a day. Adding the app to the home screen again brings it at once.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech | done |
| Every person | Anybody signed in to PoeTech | done |
| Not in the app yet | Poe Properties (pictures to a work order or a home), the church, Moore Divahs, TLC | open; re-review: 2026-12-31 |
| What was already there | Pasting a link, the boxes, the list | kept |
| What could be lost | An iPhone does not let a home-screen app into its Share sheet | said here |
| Every road in | The app's worker, and a small page when the worker is not awake | done |
| When it fails | It says what did not arrive and to share it once more | done |
| Who watches it | `share-straight-into-poetech.test.jsx` | done |
| Signed in as them | From YouTube on his phone | open: Darrell; re-review: 2026-12-31 |

## Verification

The whole road is tested, from the phone's post to the filled box, with the worker and without it.
