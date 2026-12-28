# Whoever we wrote down gets in

**The rule (Darrell, 2026-12-28, DR-2499):** if we wrote down a person's cell or email, signing in with it puts them in their place. In every app, and in every build from now on. Nobody is added twice.

## The app they are in is the answer to "which app"

Darrell, 2026-12-28: "All you're doing is logging into the app you're using... things are specifically clear. We don't like to conflate them." Nobody is asked which app they want, and no app looks for a person in another app's records.

| App | Who signs in there |
|---|---|
| Poe Properties | Our tenants, workers and managers; and landlords who use it as their own base, each with their own homes and people |
| Moore Divahs | Her people |
| The Love Corner | The Church of the Living God's people |
| TLC | Its own people |
| PoeTech | People who build with it, or use it as their admin spot, for their property too |

The one question left is who they are in that app, and that app's own records answer it.

## What happened

A tenant's name, cell and email were on her home from December 24. On December 28 at 3:13 PM she made an account with that same email. The app showed her homes for rent. She and the owners could not write to each other, and the app said "Sent". No home with a tenant had its tenant connected.

## Why it happened

| What we had | Why it did not help |
|---|---|
| A record with her email | Nothing compared it with her sign-in. Only a separate invitation was looked at |
| "Add to a space" on Signups | It wrote the word Tenant and never asked which home |
| Tests | Their made-up tenant was already connected, so the broken step was never walked |
| The gap table, eight questions | It is answered from what we know. Nobody had signed in as her |
| The open-gaps list | It reads gaps somebody wrote down. Nobody had written this one |

## How it is held now

1. **The list.** `scripts/people-on-record.json` names every table that keeps a cell or an email, the app, the person, and one answer: **in** (the function that lets them in, and the test that signs in as them), **open** (why, and the day), or **no login** (why).
2. **The check.** `scripts/people-on-record.mjs` finds those tables in the database's own definitions, not in anybody's memory. A new one with no answer fails the build. So does a test that never signs in, or never writes the person down first.
3. **The reminder.** The open ones are shown with the other gaps when a session starts, and hold new work when they are more than three days late.
4. **The question.** From DR-2499 on, every gap table has a ninth row, "Signed in as them": who, by which road, and what they could do.

## How to build anything with people in it

1. Before the screen: who is this for, and where is their cell or email already written?
2. Write the function that lets them in when they sign in. Use `my_identity_emails()`, which knows every email, cell and joined account of one person. `come_home()` (0433) is the pattern.
3. Write the test in this order: write the person down, make their account, sign in as them, see their place, receive a message, answer it. Then the ones who must not get in: a stranger, the same address under two names, a place already taken, one whose access was taken away.
4. Add the row to the list. Run `node scripts/people-on-record.mjs`.
5. When it is live, count real people: how many are written down, and how many are in. A path no real person has used is called built, not proven.
6. Never say "Sent" when the other person cannot open it.

## What it does not do

An email or a cell is not proven with a code today, so whoever first opens an account with it is taken to be that person. Owners are told each time, and can take it away. Places that hold health or bank records wait for a proven address before this rule reaches them.
