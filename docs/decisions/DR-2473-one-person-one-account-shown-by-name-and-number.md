# DR-2473: One person, one account, shown by name and number

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 7:17 to 7:37 AM CT
- **Extends:** DR-2377 (an email and a phone on one account), DR-0311 and DR-1043 (one person at either door), DR-0869 (names on a door), DR-2457 (first and last names)
- **Narrows:** DR-0172 and DR-2377 point 6: an email is now asked for at sign-up. It still never blocks anyone.
- **Word:** John 10:3

## Context

His manager had two accounts, one made with her phone and one with her email. She was given her place on the first and opened the app with the second, so she saw nothing. Her name was on neither list. He and his wife had been through the same. He asked for name, email and cell phone together, for signals such as the internet a person uses, for every user to be checked, and for a manager to be made in Poe Properties and nowhere else, before the church comes in.

## What was measured

- Live, at 7:31 AM: 34 accounts. 10 opened by a phone, 24 by an email, 1 holding both.
- Signing up asked for a phone or an email, never both. The second was offered later, inside.
- A sign-in address was saved where a name goes, counted as a name, and hid the box that asks for one.
- The name a person typed when they signed up was read by no list unless they had a seat somewhere.
- The People tab placed a manager on one door. Every rental could be given only from PoeTech.

## Impact

Everyone who signs in to any of the apps, and every owner who gives someone a place.

## Decision

1. **One screen asks for the name, cell phone and email, with one PIN.** Either opens the account. "I don't have an email" and "I don't have a cell phone" are one tap, and work as before. An email that has an account is never given a second.
2. **Name, number and email sit together** wherever a person is listed. An address or number is never kept as a name (0424).
3. **Every account is looked at for one person who has two** (0425): the name, what each typed, the owner's contacts, the same phone in hand, the same internet, made in the same days.
4. **Signals ask; a person answers.** A home, a church and a school share one internet, so that alone never counts. The platform's owner says yes, or the person proves it with a PIN. Both are written down and can be undone. Nothing is deleted.
5. **No trail of where people go.** The internet and the phone are kept as scrambles for 90 days, never shown, only counted. No location is taken (Data as Empowerment, anti-pattern 3).
6. **A manager is made on the People tab in Poe Properties:** type a name, tap the account they have, press once. A manager starts on every rental. An invitation holds both the number and the email.
7. **Nobody is asked over and over** (8:25 AM CT). A person adds a phone, an email, a name or a picture when they want to, in My profile or from one quiet button in Poe Properties, and it goes on the account they have.
8. The sign-ups list says a rental role instead of "No space yet", and an app opened today counts as active today.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Two accounts that both have an email are found but cannot be joined: an account holds one email | agent | closed by DR-2476 |
| A tenant's lease papers and a worker's tax papers are asked for on their own forms, not with the rest | agent | open: list them in the same place; re-review: 2026-12-30 |
| The event sign-up page makes an account with an email alone | agent | closed 2026-12-28: it opens the same one screen, filled in with what they typed |

## Verification

`0424` and `0425` smokes on the whole database, with `0393` still passing; `one-person-has-one-account.test.jsx`, `a-person-is-shown-by-name-and-number.test.jsx`.
