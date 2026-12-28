# DR-2476: An account holds more than one email

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 7:31 and 7:36 AM CT: his wife has two accounts, and everyone should have one, correctly
- **Extends:** DR-2473 (one person, one account), DR-2377 (an email and a phone)
- **Replaces:** the "two emails" refusal in DR-2377 point 5. Two sealed vaults are still refused.
- **Word:** John 10:3

## Context

DR-2473 makes two accounts one, except when both have an email. A person with a work email and a home email stayed two people.

## What was measured

- Live, 7:31 AM: 24 of 34 accounts are opened by an email, so two emails is the likelier pair.
- An account's sign-in record has room for one email. A phone was given a place beside it on 2026-12-25; a second email had none.
- Every rule that names a family member by email already lists both of hers, so joining them takes nothing away.

## Impact

Anyone with more than one email, in every app.

## Decision

1. **Another email is kept beside the account** (0426), as a phone is. It opens the account with its own password, or with the PIN.
2. The first email stays first: the one with a seat in the family, then the older.
3. An invitation sent to any of a person's emails finds them. No second account is made for an email that has one.
4. A person adds another email of theirs in My profile. If it opens another account, its password proves it and the two become one.
5. Nothing is deleted, and it can be undone.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Google sign-in with a second email that never had an account of its own is refused, not sent to the account | agent | open: send it there; re-review: 2026-12-30 |

## Verification

`0426-an-account-holds-more-than-one-email-smoke.sql` on the whole database, joined, signed in five ways and taken apart, with 0393, 0400, 0424 and 0425 still passing.
