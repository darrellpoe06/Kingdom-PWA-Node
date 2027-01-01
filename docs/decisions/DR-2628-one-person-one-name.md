# DR-2628 — One person, one entry, by their name

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2473 (one person, one account), DR-2590 (the list says their names), DR-0342 (profiles), DR-2328 (who may write to whom)

## Context

"I thought you fixed the name situation. It looks like my son's name is not actually inside of the location for the messaging... make sure the profiles are aligned and make sure they all work similar or same actually."

DR-2590 knew a sign-in name only when it had a number in it, and only on the account it came from. His son's had no number, and a second one was kept on another of his accounts. The list to message also showed every account a person has, his own second one included.

## What was measured

On the live record: 36 accounts. Three belong to his son and two to him, already joined. Eight seats held a sign-in name while the person's own name was known.

## Decision

1. One lower-case word with no space is how a sign-in name looks. It gives way whenever the person's own name is known on any account of theirs. A full name comes before half of one.
2. A name somebody wrote is never replaced, and a name nobody gave is never made up.
3. Who may write to whom is DR-2328's rule, unchanged. The list to message shows each person once, on the account they used last, and never the reader's own other account.
4. A person's card and picture are the same whichever of their accounts is asked for.
5. A message carries its sender's name, so the phone that rings says it too.
6. One rule in the database is asked by every list, seat and team (0485).

## Impact

Everybody who is written to, seated on a team or looked up is found by name. It decides nothing about who may write to whom.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Messages in every app, Access, Members, every ministry, the bus, the choir | done |
| Every person | Everybody with a seat | done |
| Not in the app yet | A message goes to one account of a person. Signed in on another of theirs, they do not see it | open; re-review: 2027-01-05 |
| What was already there | Every conversation, title and job | kept |
| What could be lost | Nothing: no account is joined or removed here | done |
| Every road in | The seat, the lists, the card, the message | done |
| When it fails | The sign-in name, as before | done |
| Who watches it | `0485-one-person-one-name-smoke.sql` | done |
| Signed in as them | His list to message | open: Darrell; re-review: 2027-01-02 |

## Verification

The smoke has an owner with two accounts, a son with two, a person who never gave a name, and a name an owner wrote. The smokes of 0424, 0470, 0471, 0386, 0396 and 0410 still pass.
