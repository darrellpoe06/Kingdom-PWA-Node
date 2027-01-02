# DR-2521: Google sign-in needs no secret

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (how a person signs in)
- **Type:** feature
**Area:** `google-direct.js`, `oauth-popup.js`, `supabase.js`, `main.jsx`
**Asked for by:** Darrell, more than once, and again 2027-01-01, 3:38 AM Central; for all of the apps, 3:45 AM.
**Pairs with:** DR-0361 (the move off the old host dropped Google), DR-1622 (no outside system is the only door)

## Context

When the sign-in server came home, Google’s key stayed in the old host’s settings. The way back asked Darrell to copy a secret onto the NAS by hand, and it never happened.

## What was measured

The server answers that Google is off. Its own code checks a Google note by Google’s signature, who it was made for and the question this device asked. It needs the public key’s name for that, and no secret.

## Decision

1. **One public key, for poetech.us only,** in a Google project made for sign-in.
2. **Google sends the person back to the app they were in,** with a signed note. Our server checks it.
3. **We ask for name, email and picture,** never mail or files. No script of Google’s runs in our pages.
4. **The same button in all five apps.**
5. **Until the key is in and the server is on,** the button says so and names the ways that work.
6. Email with a password, and phone with a PIN, stay.

## Impact

People use the account they already have, and nobody has to carry a secret.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The sign-in box in every app, the conference page, a new device | done |
| Every person | Anybody with a Google account | done |
| Not in the app yet | Nothing left out | done |
| An app opened before the change | It asked the old address and was told “missing OAuth secret” (Christina, 1:34 PM). The server now sends it to the road that works | done |
| What was already there | The button and its plain words when Google is off | kept |
| What could be lost | A person’s account: the same confirmed email is the same account. Somebody who came by cell and PIN got a second one: closed by DR-2669 | done |
| Every road in | A small window on a computer, the page itself on a phone | done |
| When it fails | It says nothing was changed and names the other ways | done |
| Who watches it | `google-sign-in-works.test.js`, and the sign-in server’s own list of what is on | done |
| Signed in as them | A real Google sign-in in each of the five apps | open; re-review: 2027-01-02 |

## Verification

`google-sign-in-works.test.js`.

**Turned on 2027-01-01, 10:45 AM Central,** on Darrell’s yes: the project “The Love Corner”, one public key, five return addresses, published. The NAS fills the key in by itself where none was set (`install.sh`). To turn it off, set `GOOGLE_ENABLED=false` there; that stands. What we keep is said at poetech.us/privacy; the attorney’s full policy is still to come.
