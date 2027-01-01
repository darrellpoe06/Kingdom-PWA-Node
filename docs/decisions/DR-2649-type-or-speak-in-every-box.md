# DR-2649: Type or speak, in every box, in every app

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A (one button the whole app shares)
- **Type:** feature
**Area:** `speak-anywhere.js`, `speak-anywhere-boot.js`, `SpeakAnywhere.jsx`, `voice-dictation.js`, `main.jsx`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 11:13 AM Central.
**Pairs with:** DR-0131 (one way of listening), DR-0748 (nothing interrupts words), DR-2545 (hearing on the phone), TLC-FIREWALL, DR-2648

## Context

“Everywhere should have the ability to type and just talk it in.” Nine screens had a Speak button. Every other box could only be typed in.

## What was measured

Nine screens called the shared listening code. The date boxes already had one rule for every box in every app (`date-picker-tap`), and this follows it.

## Decision

1. **Go into any box and a Speak button is there,** above the keyboard. Typing is just as it was.
2. **The words go where the cursor is,** in the way the box wants: an email, a phone, a number.
3. **Never offered** for a password, PIN, code, card, bank or government number, which nobody should say out loud.
4. **Hearing stays on the phone wherever the phone can do it,** for every Speak button. Where it cannot, the browser’s own free service listens, as it did before.
5. **In the TLC app it is offered only when the phone itself can hear.** Nothing said there goes anywhere.
6. A screen with its own Speak button keeps it. Nothing loads until somebody goes into a box.

## Impact

Anybody who is not at ease typing can use every form we have.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every box in all five apps | done |
| Every person | Anybody, signed in or not | done |
| Not in the app yet | The study sheet, which is a page and not a box | open; re-review: 2027-01-08 |
| What was already there | The nine screens that had their own | kept |
| What could be lost | Nothing | done |
| Every road in | A tap, the keyboard’s next key, a screen made later | done |
| When it fails | A browser that cannot listen shows no button, and typing is there | done |
| Who watches it | `speak-anywhere.test.jsx` | done |
| Signed in as them | He speaks a name into a form on his phone | open; re-review: 2027-01-02 |

## Verification

`speak-anywhere.test.jsx`; the listening tests that were there.
