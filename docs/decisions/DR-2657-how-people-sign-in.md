# DR-2657: How people sign in, and which way works

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** A (a count of what is already kept)
- **Type:** feature
**Area:** `0499`, `HowPeopleSignIn.jsx`, Admin: who has access
**Asked for by:** Darrell, 2027-01-01, 1:31 PM Central.
**Pairs with:** DR-1336 (sign-ins and failures are on the record), DR-2521 (Google needs no secret), DR-0172 (a phone and a PIN)

## Context

“Keep track of how people log in, how they like to log in. Do they like using Google, or do they use their regular username and PIN? What is the actual best way, and what are people using?”

## What was measured

The live server at 1:33 PM: 219 sessions by 17 people with a password or a PIN, 7 by 3 people with a link or code, and 1 with Google, which had been on for three hours.

## Decision

1. **Four ways are counted apart:** cell number and PIN, email and password, Google, and a link or code we sent.
2. **The tries that did not get in are beside them,** because the best way is the one that works.
3. **Each person’s ways are listed by name,** so the office knows who needs help. Never a number, an address, a PIN or a password.
4. **Only the platform’s owner reads it.**

## Impact

Darrell, and anybody he helps to get in.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Admin, who has access | done |
| Every person | The platform’s owner; nobody else | done |
| Not in the app yet | A try with Google that never came back is not counted | open; re-review: 2027-01-08 |
| What was already there | The access report | kept |
| What could be lost | Nothing; it reads what is kept | done |
| Every road in | Admin | done |
| When it fails | It says it could not be read | done |
| Who watches it | `0499` smoke, `how-people-sign-in.test.jsx` | done |
| Signed in as them | open: Darrell | open; re-review: 2027-01-04 |

## Verification

The smoke; the tests.
