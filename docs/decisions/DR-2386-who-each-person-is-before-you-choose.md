# DR-2386 — Who each person is, before you choose

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (12:33 CT, from his phone, on "Choose who goes first")
- **Extends:** DR-2343, DR-2339

## Context

"Context and evidence?!!!! This didn't tell me any details??????!!!!! I still don't really know anything...."

## What was measured

- The list gave a phone number or the front of an email, a count, and a button. No name, no word they wrote, no date, no result.
- He was on it twice, once for each of his accounts.
- It did not say what "Put first" would do to the notes waiting now.
- A test had passed on it. It checked that the button worked, not that a person could decide.

## Impact

The family's owners and admins, who are the only ones who open it.

## Decision

1. Each person has a name. It is read from the owner's own contacts and from the spaces they share: the family, the church, tenants, applicants, the crew. Where nobody has it, the card says so and asks.
2. Each card says how you know them, how they sign in, how many notes, from when to when, mostly about what, and what came of them.
3. It says what the button would do to that person today, with the number of notes.
4. "Read what they wrote" opens their notes in their own words, newest first, each with what came of it. A new one can be answered there.
5. A person with two accounts is one card, and going first covers both.
6. Words and ties are shown only from spaces the reader belongs to. A private note is shown only to that space's owner or admin.

## Gaps

| Where | Before | After |
|---|---|---|
| The card | a number and a count | a name, ties, dates, words, results |
| Two accounts | two rows | one |
| What the button does | one line for everyone | said for that person |
| Other lists that show a number for a name | not looked at | open: walk each owner list; re-review: 2026-12-29 |

## Verification

`0396-who-each-person-is-smoke.sql` proves the name, the one row, the results, the walls and the refusals. `who-each-person-is.test.jsx` reads the card the way he would.
