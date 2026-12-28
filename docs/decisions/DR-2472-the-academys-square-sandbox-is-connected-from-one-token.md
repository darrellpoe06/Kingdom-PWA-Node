# DR-2472 — The Academy's Square sandbox is connected from one token

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell ("prepare the technical integration on your end so that my involvement is minimal"; sandbox first; no live payments without approval)
- **Extends:** DR-2469

## Context

Checkout needed six settings entered by hand and a webhook made in Square's console. A second gap would have stopped the first test purchase: someone with an existing sign-in had no way to set up a student profile, which checkout requires.

## What was measured

- Square's official library (`square` 47.0.0) has webhook subscription list, create, get and test calls, and the sandbox host.
- Tests with a stubbed Square: the settings produced open test mode only; a wrong token is refused without being repeated; the script holds no live host.
- Not yet run against Square: no token exists yet.

## Decision

1. The owner saves one repository Actions secret, `ACADEMY_SQUARE_SANDBOX_TOKEN` (encrypted, not a file in the repository).
2. A dispatch-only workflow finds the location, makes or reuses the webhook, installs the settings, redeploys, checks the checkout answers test mode and has Square send a signed test event.
3. It refuses to run against a live checkout and cannot create one.
4. A signed-in person without a student profile can set one up where registration is allowed (stewards only until launch).

## Impact

One new workflow (line ceiling raised to 24696) and one account-page form. No database change.

## Verification after merge

After the secret is saved: run the workflow, then one sandbox purchase and one refund.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Secret not yet saved, so nothing has run against Square | owner | open: save the sandbox token; re-review: 2027-01-11 |
| Going live needs a separate road and the owner's approval | agent | open: after the sandbox test and the policies; re-review: 2027-01-11 |

## Added 2026-12-28: the first run

The token was accepted, the webhook was made, the settings installed and the live checkout answered test mode. The
last proof failed: Square returns the test result at the top level and the script read one level down. Fixed, with a
test that uses the real shape.
