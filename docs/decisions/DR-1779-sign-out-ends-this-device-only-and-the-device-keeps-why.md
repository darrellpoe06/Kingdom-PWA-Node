# DR-1779: Sign out ends this device only, and the device keeps why

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B (sign-in behaviour; no schema, no data leaves the device)
**Type:** fix
**Area:** `app/src/lib/supabase.js` (`signOut`, `SIGN_OUT_SCOPE`, the SIGNED_OUT handler), `app/src/lib/auth-session-guard.js`, `app/src/lib/sign-out-record.js` (new), `app/src/components/AuthModal.jsx`
**Sent in by:** Darrell, 2026-12-01, with a screenshot of the Learning Zone on his phone showing "Sign in" over his reading places: "Not signed in but has records.... history? Why am I not signed in?"
**Pairs with:** DR-1620 (a null that is not a sign-out), the auth-session guard, door-session (2026-08-28), DR-1336 (sign-ins on the record), DR-0076

## Context

The phone showed his Continue Learning list while signed out. That list is the device's own record (`learn-resume`, localStorage only), so it is right that it stays. The sign-out itself could not be explained. The server records sign-in attempts (0315), not sign-outs. The app cleared the session without keeping a word about why.

## What was measured

- `@supabase/auth-js` `GoTrueClient.signOut(options = { scope: 'global' })` (node_modules, line 3417). The app's `signOut()` called it with no options, so every Sign out press ended **every** session the account holds.
- Sign-out is offered on the phone, the TV (the phone-approval door), the laptop, Poe Properties and Moore. A press on any of them signed the others out at their next token renewal. The renewal is then refused, and the guard (`resolveAuthSession`) correctly concludes it is a real sign-out.
- The guard kept nothing about the failure: the refusal's status and code were dropped.

## Decision

1. **Sign out ends this device only.** `signOut()` passes `{ scope: 'local' }` (`SIGN_OUT_SCOPE`). The server still ends this device's session, and the session is cleared here. Other devices stay signed in.
2. **The device keeps why.** Every real sign-out the guard resolves writes one row to `poe-sign-out-record` (localStorage, last 10): when, and the cause. The cause is `you-signed-out`, `renewal-refused` (the server answered and would not renew) or `server-unreachable` (no answer). A refusal also keeps its HTTP status and the server's code-shaped error code. Never a token, a message or an email. One event is one row, however many subscribers resolve it.
3. **The sign-in sheet says it.** When the last sign-out in the past 14 days was not pressed on this device, the sheet shows one plain line under its heading, e.g. "Signed out Dec 1, 4:20 PM. The sign-in server would not renew this device's sign-in (refresh token not found)." It is in the sheet's grey, not the error red.
4. Behaviour of the guard is unchanged: it still recovers a stale token first and clears only a genuine failure.

## Impact

- Pressing Sign out on one device no longer signs the family's other devices out.
- The next unexplained sign-out names its own cause on the screen where the person signs back in, so the question can be answered from the device instead of guessed.
- A "sign out everywhere" control does not exist after this; the old behaviour was never offered as one. If wanted, it is its own decision. `re-review: 2027-01-15`.

## Verification

- `why-a-device-was-signed-out.test.js` (9 cases): cause naming, the guard handing status and code through, the record's shape, cap, de-duplication and broken-store safety, the sheet's 14-day rule.
- Proven to catch: with `supabase.js` as on main, the scope pin and the record pin both fail (2 failures).
- `auth-session-guard`, `a-failed-refresh-is-not-a-sign-out`, `a-null-that-is-not-a-sign-out`, `auth-modal-render`, `auth-modal-tv`: 42 pass. The four guard cases that pinned the exact return shape now pin `session: null, recovered: false` with `toMatchObject`.
- Not measured: which device's Sign out, if any, ended Darrell's phone session today. The record exists from this change on.
