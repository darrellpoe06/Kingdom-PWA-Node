# DR-2517: A roommate keeps their own cell and email, and one list holds all a person sent

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (new for tenants and those who live with them; nobody reads more of anybody else)
**Type:** build
**Area:** `infra/supabase/migrations-auto/0446-a-roommate-tells-us-how-to-reach-them.sql`, `app/src/modules/properties/HowToReachMe.jsx`, `app/src/modules/properties/WhoElseLivesHere.jsx`, `app/src/modules/properties/EverythingISent.jsx`, `app/src/modules/properties/household-cloud.js`, `app/src/modules/properties/everything-i-sent.js`
**Sent in by:** Darrell, 2026-12-28, 6:01 PM CT: a tenant can update their data, submit information, "so they can see what they told us, when they told us". 8:06 PM: "know when the latest and when it was first."
**Pairs with:** DR-1167, DR-2503, DR-2505, DR-2506

## Context

Two dated gaps of DR-2503: a roommate had nowhere to give a cell or email, and what a tenant had sent was spread over four tabs.

## What was measured

Walked on a phone in the practice copy as a roommate. She is in the home, gives her cell and email, reads them back, and finds what she has sent in one list. Signed in as the tenant and as a stranger, the database gives neither of them any of it.

## Decision

1. Somebody who lives with the tenant keeps their own cell and email. The boxes start with what they signed up with. It is read back once before it is saved.
2. Every one they give is a new row. Nothing is written over, so the first and the latest are both there.
3. The people who run the home see who else lives there, how to reach them, and the day they said so.
4. A roommate reads none of the tenant's answers (DR-2503), and the tenant reads none of a roommate's.
5. A tenant or a roommate sees everything they themselves sent, newest first: messages, repairs with where each stands now, papers and pictures.

## Impact

Nobody's access changes, and how a person signs in does not change. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the tenant's home page and the owner's Who lives here | both | closed |
| Every person: roommate, tenant, owner, manager, stranger | the smoke signs in as four; a manager reads by the rule of the tenant's record | closed |
| Not in the app yet: an owner told when a roommate changes a number | the day is shown on the home | open: re-review: 2027-01-05 |
| What was already there: My information and the four tabs | untouched | closed |
| What could be lost: an email left empty when only the cell changes | the one before is kept | closed |
| Every road in: email or cell sign-up | both fill the boxes | closed |
| When it fails: one kind cannot be read | it is named, and the rest is shown | closed |
| Who watches it: every release | the smoke and the walk run on every change | closed |
| Signed in as them: a roommate | walked | closed |

## Verification

`0446-a-roommate-tells-us-how-to-reach-them-smoke.sql`, `a-roommate-keeps-their-own-cell-and-email.test.jsx`, `practice-people.mjs --only=roommate`.
