# DR-2699: PoeTech does not advertise the homes; Poe Properties does

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A (one signed-out page; nothing inside the app)
- **Type:** decision
**Area:** `app/src/components/PublicFrontDoor.jsx`, the boot witness, the shelf probe
**Asked for by:** Darrell, 2027-01-02, 11:40 AM Central, with a picture of the page
**Changes:** DR-0958 point 1 (the homes come first on poetech.us) and the same line in DR-1046 and DR-1236
**Keeps:** DR-0958 points 2 and 5: nobody is met by a PIN pad, and signing in is one tap away

## Context

“There should not be houses at the bottom of PoeTech when it’s signed out... We’re advertising rental properties that Poe Properties is already advertising.” And: “I’m not trying to tell you to take it out of PoeTech... Only the advertising at the bottom when someone’s logged out.” In October he had asked for them there, when PoeTech’s page was the only one a stranger met. Poe Properties has had its own door since.

## What was measured

The page showed three homes under PoeTech’s welcome. The same three, with every picture, Apply, Book a stay and Ask a question, are at Poe Properties’ own door with no account. A listing somebody shares opens there, never here.

## Decision

1. poetech.us, signed out, is PoeTech’s welcome, the family sample and Sign in.
2. It reads no homes, and its words do not name Poe Properties.
3. The homes are advertised at Poe Properties’ own door, as they were.
4. Signed in, nothing changed: every part of Poe Properties inside PoeTech is where it was.

## Impact

Somebody who types poetech.us looking for a home no longer meets one there. The homes’ own links and codes go to Poe Properties.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech’s signed-out page | done |
| Every person | A stranger; somebody signed out of their account | done |
| Every road in | poetech.us, and the app opened signed out | done |
| What was already there | The welcome, both Sign in buttons, the sample, the church’s own door | kept |
| What could be lost | A printed code for a home that was made for poetech.us itself | open; re-review: 2027-01-16 |
| When it fails | The page reads nothing, so there is nothing to fail | done |
| Who watches it | `poetech-does-not-advertise-the-homes.test.jsx`; the deploy’s witness knows the new page | done |
| Not in the app yet | Nothing | done |
| Signed in as them | The live page, signed out, after it ships | open; re-review: 2027-01-03 |

## Verification

The new test fails on the page as it was. The suite that proves a stranger sees each home’s pictures now runs on Poe Properties’ door.
