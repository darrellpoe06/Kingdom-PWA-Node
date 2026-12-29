# DR-2503: A tenant keeps their own information, and what they told us stays

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** product
**Area:** `app/src/modules/properties/MyInformation.jsx`, `infra/supabase/migrations-auto/0437-a-tenant-keeps-their-own-information.sql`
**Sent in by:** Darrell, 2026-12-28, 6:01 PM CT: "Make sure a tenant can update their data as well... And also, so they can see what they told us, when they told us... I'm not trying to have them see too much, but I do want them to see static information for historical information while at the same time being able to update information."
**Pairs with:** DR-2246, DR-2272, DR-2497, DR-2502

## Context

A tenant's answers and every change to them were already kept with the day (0358, 0366). The only place to see or change them was the link to the form. In the app there was nothing.

## What was measured

- `loadRecordChanges` was read by the owners' screen only. A tenant had the right to read it and no place to.
- The cell and email on the home could be written by an owner only.

## Impact

Tenants, and whoever has to reach them.

## Decision

1. **My place** has **My information**: what we have, and one button to change it. It covers how to reach them, an emergency contact, who lives there, cars, pets and the rest of the form they know.
2. **What I told you, and when** lists every change they made, with the day and what it said before. Nobody can edit it.
3. They see their own words. What an owner or a manager wrote in the history is not listed on their screen.
4. Their name, address, lease and rent are shown and not changed here: they are on the lease. A new name comes by message.
5. An empty cell or email never replaces a real one. How they sign in does not change.
6. Team talk says who updated and what kind of thing it was, not the words.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Poe Properties | the tenant's My place | closed |
| Every person: roommates | they see the home and not the tenant's answers | open: a roommate's own cell and email; re-review: 2026-12-31 |
| Not in the app yet: papers they sent, in this same list | under Documents, each with its day | open: one list of all they sent; re-review: 2026-12-31 |
| What was already there: the form link, Read their answers, What has changed | kept | closed |
| What could be lost | nothing: each change keeps what it said before | closed |
| Every road in: the app, and the form link | both write the same record | closed |
| When it fails: no signal | it says so, and what they typed stays | closed |
| Who watches it: owners and managers | Team talk | closed |
| Signed in as them: Ruth, a made-up tenant | she changes her cell, emergency contact and pets, reads them back, and still signs in | closed |

## Verification

`0437-a-tenant-keeps-their-own-information-smoke.sql` signs in as the tenant, another tenant and the owner. `a-tenant-keeps-their-information.test.jsx`. `practice-people.mjs`, new-tenant.
