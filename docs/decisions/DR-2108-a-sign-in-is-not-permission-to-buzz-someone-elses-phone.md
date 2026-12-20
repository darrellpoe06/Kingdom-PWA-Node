# DR-2108: A sign-in is not permission to buzz someone else's phone

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A
**Type:** Decision
**Area:** `app/functions/api/push-send.js`, `app/src/lib/push-send-policy.js`, `app/src/__tests__/push-send-proves-the-sender.test.js`
**Sent in by:** Darrell, 2026-12-19, the Research Day Intake: run the security audit on the app (REV-0264).
**Reserved:** `refs/heads/reserve/dr-2108` on origin.
**Pairs with:** DR-2082, DR-0076, DR-0060, DR-1340

## Context

The sender has four topics. For `live` it proves the caller by writing the live state as them and letting the database decide. For `message`, `fault` and `lesson` it asked only that a sign-in header be present, and never checked it. It then used the house's own key to read other people's devices and send the title, words and link the caller chose to the user ids the caller named. The Research Day security pass (DR-2082, REV-0264) found this by reading the code. DR-2082 item 8 holds detail of an open finding out of this public repository until the fix lands; this is the fix, so the detail is here.

## What was measured

- Read at `app/functions/api/push-send.js` before this change: the only check on the three topics was `!machineOk && !userJwt`.
- The house's own sender (`scripts/push-outbox-drain-over-tailnet.sh`) carries the machine token in `x-push-token` and no sign-in, so it is unaffected.
- The one caller with a person's sign-in is `notifyNewMessage` in `app/src/lib/push-announce.js`, after the message row is saved.
- No send through this hole was found; the send ledger was not audited for one.

## Decision

1. `fault` and `lesson` are sent by the house only: the machine token, or 403.
2. A person may announce only a message they themselves sent. The function reads the `direct_messages` row as the caller, so the database proves the sign-in and that the caller may see the row. The sign-in's subject must be the row's sender.
3. The recipient and the space come from that row, never from the request.
4. The refusal happens before the send ledger is written, so a refused call leaves no lock behind.
5. The rule is one pure function, `senderProof`, in the tested policy module; the endpoint only does the reading.

## Not done

- The title, words and link of a message notice are still the caller's, inside the existing length caps, and go only to the real recipient of a real message. Fixing the words server-side is parked. `re-review: 2026-12-26`.
- The send ledger was not searched for past misuse. `re-review: 2026-12-22`.
- The other findings of the pass are not closed by this record. `re-review: 2026-12-22`.

## Verification

- `push-send-proves-the-sender.test.js`: the house passes on every topic; a person is refused a fault or lesson notice; the real sender passes and gets the row's recipient; PROVEN TO CATCH a message someone else sent, a row the database withheld, a forged header, and, run through the endpoint itself, a signed-in stranger refused with no ledger write.
- The neighbouring push tests still pass (85 tests across four files).
- After deploy: an unsigned-for lesson send to the live endpoint must answer 403.
