# DR-2272: Tenants we already know are filled in, and only correct it

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-2246 (one link for current tenants), DR-2248 (past applications)
- **re-review:** 2026-12-30, after the old applications are in

## Context

Darrell: *"our current tenants information should be added to the current place they are renting... not just their names... why have them fill out what they already have... updating their information is easier."*

## What was measured

Each home offered a list to choose one application from, one home at a time. A tenant who was let in saw nothing of what was on file, so the only way to correct one answer was to answer them all. Most tenants on file had a name and no phone.

## Impact

Tenants were asked for what they had already given, and a home with no phone could not be sent its login.

## Decision

1. When a tenant's own application is here, the page names each home and fills them all with one press: phone, email, household, emergency contact, vehicle, pets. What is already on the home stands.
2. A match is by phone, by full name, or by first name for that same home. Two people with one name are left to the landlord.
3. A home that fails is named and the rest still land.
4. The text to a tenant we know says so. Once in, they see what we have, change what is different, and save.

## Verification

`tenants-already-known-are-filled-in.test.jsx`, with made-up people: each kind of match, the two refusals, one failure among several, and a tenant correcting one answer. The database rules are those of 0358; nothing new was opened.

## Follow-through, 2026-12-24

The old form's applications were brought in, and each tenant with a sure match was filled in. Two homes at one address read the same because the unit was left out of the name; every page now uses one name with the unit in it. The page also still offered a home it had just filled; it no longer does. A home with no tenant named asks "Who lives here?" and lists whoever applied for it, one tap each. An application does not prove who moved in, so nobody is filled in without that tap.
