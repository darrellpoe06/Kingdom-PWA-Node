# DR-2669: A new way in is not a new person

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (sign-in, the church’s Members page)
- **Type:** fix
**Area:** `infra/supabase/migrations-auto/0506-somebody-already-here-is-known.sql`, `app/src/components/{BeenHere,AlreadyHere,WhoCame}.jsx`, `app/functions/api/my-account.js`
**Asked for by:** Darrell, 2027-01-01, 6:09 PM and 6:14 PM
**Pairs with:** DR-2473 and DR-2476 (one person, one account), DR-2508 and DR-2524 (who came; the church’s own records), DR-2521 (Google sign-in), DR-1043

## Context

"Why would we be asking for [a leader]?... He’s literally in a leadership role inside the app. Find it and fix it." Then: "look for the same exact name... and then ask them if that is who they are... Do we need to update your information? You’re a user, you’re you."

## What was measured

- He had used his cell number and PIN since September and led two ministries. Google was turned on at 10:45 AM. At 5:33 PM he tapped it, and Google knows no cell number: a second account.
- The office’s list showed him as new. It compared names only with records tied to nobody (DR-2524), and his were tied.
- The look across all accounts (DR-2473) would have named the pair. It is on the platform’s Signups page, not where people are brought in.
- Nothing asked him. The question about another account was asked only on a phone both accounts had used.
- Darrell made the two one at 6:11 PM. 73 records moved; his titles, lists and access are on the one account, and both ways open it.

## Decision

What was decided before stands: a likeness asks, a person answers, and only the office brings anybody in.

1. **The office is told first.** Whoever carries the name of somebody in the church is shown as already here, with what they do. "Same person" or "two different people" comes before "Bring in". The same is asked when one name is already in twice.
2. **"Same person" is pressed by the platform’s owner,** as in DR-2473, and can be undone. Another office person is told how the person does it themselves.
3. **The person is asked once, in any of the five apps:** an account Google just made, or one whose full name, or given email or cell, is on another account a PIN or password opens.
4. **They prove it with that PIN or password.** It only joins. A number nobody has is never added by it.
5. **They are never told another account was found.** A name is easily typed, and being in one of our apps is a person’s own business.
6. **Then what we have for them is shown,** to be put right: every email and number, one account.

## Impact

Nobody who was here before is a stranger for signing in a new way.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The five apps; the church’s Members page; the platform’s Signups | done |
| Every person | The person, the office, the platform’s owner | done |
| Not in the app yet | Somebody whose first account opens only with Google cannot prove it with a PIN: the office or owner says yes | open; re-review: 2027-01-08 |
| What was already there | The join, the undo, the look across accounts, the church’s records | kept |
| What could be lost | Nothing: a wrong PIN or password changes nothing | done |
| Every road in | Google, cell and PIN, email and password | done |
| When it fails | It says so and names who can help; the question comes again | done |
| Who watches it | The 0506 smoke, `one-person-is-known.test.jsx` | done |
| Signed in as them | A real first Google sign-in by somebody who was here before | open; re-review: 2027-01-04 |

## Verification

The smoke plays his day with made-up people: waiting, brought in twice, said no to, a wrong PIN, a number nobody has, and his own PIN.
