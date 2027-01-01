# DR-2661: The mic is small, beside the box, and waits to be pressed

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A (one button the whole app shares)
- **Type:** fix
**Area:** `app/src/components/SpeakAnywhere.jsx`
**Asked for by:** Darrell, 2027-01-01, 3:22 PM
**Pairs with:** DR-2649 (type or speak, in every box; this changes how its button looks and where it stands)

## Context

"It just automatically pops up for voice when you want to text... Make that act feel normal. Don’t make it look invasive."

## What was measured

Going into any box put a large bordered button with the word Speak over the page, above the keyboard. It never listened by itself, and it looked as though it was about to.

## Decision

1. **A small gray mic,** on the line just above the box at its right end, off what is being typed. No word, no shadow.
2. **Nothing else shows until it is pressed.** Then it turns red and what it hears is beside it.
3. Everything DR-2649 decided about where it is offered stands.

## Impact

Typing looks like typing, and speaking is there for whoever wants it.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every box in all five apps | done |
| Every person | Anybody | done |
| Not in the app yet | A way to turn it off for good on a phone, if anybody asks | open; re-review: 2027-01-15 |
| What was already there | Speaking into every box | kept |
| What could be lost | Nothing | done |
| Every road in | A tap, the keyboard’s next key | done |
| When it fails | A browser that cannot listen shows no mic | done |
| Who watches it | `speak-anywhere.test.jsx` | done |
| Signed in as them | A form on his phone | open; re-review: 2027-01-02 |

## Verification

`speak-anywhere.test.jsx`.
