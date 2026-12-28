# DR-2482: Name, cell and email on every person, always

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 10:25 AM CT: he knows his workers' numbers and must be able to add them to their accounts; 10:26 AM: always all options available
- **Extends:** DR-2473 (one person, one account), DR-0172 (the phone and PIN door)
- **Word:** Proverbs 27:23

## Context

Two of his people were on the list by email. He had their cell numbers and nowhere to put them.

## What was measured

- The form on a person had two boxes, first and last name. A number or email could be given only when somebody was first invited.
- A second way in, when it was given, was kept and used to let them in, but the list did not show a number kept beside an email.
- Someone who came in by the second way could not read their own invitation: the read rule looked at the first address only.

## Impact

Owners of any rentals, and every manager, 1099 worker, tenant and household member on a door.

## Decision

1. **One form, four boxes, every time:** first name, last name, cell phone, email. What is known is filled in. Only an owner has it.
2. **The number goes on the account they already have** (0429), so it can never make a second one. Their own password opens it by that number until they set a PIN. The owner sees neither.
3. **If the number already has an account**, he is told and may make the two one with a tap. Nothing is joined or written by itself.
4. A number typed wrong is corrected and lets go of the account. One the person has set a PIN on is theirs, and stays.
5. Someone who has not opened the app has a **Text them the link** button beside their number.
6. An owner of other rentals writes on their own list only, and is never told that a number has an account elsewhere.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: the list, the job picker, the text buttons | a number beside an email was not shown | closed: all three read it |
| Every person: manager, worker, another landlord | no writer at all | closed: refused, tried as each |
| Someone who has not opened the app | could be let in by one address | closed: either opens it, and they read their own invitation |
| What was already there | invitations with one address | closed: they are the ones this fills in |
| Every road in: PoeTech's Signups list | shows a number, cannot add one | open: the same form there; re-review: 2026-12-29 |
| An email added beside a phone account | kept on the invitation, not yet a way to sign in | open: with the Google sign-in case, DR-2473; re-review: 2026-12-30 |
| When it fails | n/a | closed: each reason is said in words, and nothing is half written |
| Who watches it | n/a | closed: the smoke runs on the whole database with every change |

## Verification

`0429-name-cell-and-email-on-every-person-smoke.sql` on the whole database, with the smokes of 0289, 0393, 0404, 0405, 0425, 0427 and 0428 beside it. `a-person-is-shown-by-name-and-number.test.jsx` holds the screen.
