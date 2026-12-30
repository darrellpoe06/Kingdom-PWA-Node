# DR-2323 — What we know about who lives where is kept, without a press

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2272 (fill every home we already have an application for), DR-2248 (nobody types it twice)

## Context

Darrell, pressing the same red button: "I keep pushing the same button to pull this tenant in, and it keeps making me do it over and over and over and over again. What is going on? Fix it." Then, over the list that says "Got the place, lives here now": "We already show who stays where. We just don't let the data stay. Fix it."

## What was measured

Read on his own screen: the home's four answers were saved, and one thing was still "to add", the tenant's whole name. Her first name was on the property, and the tenancy had no name at all. The offer read the name from the property; the save looked only at the tenancy, found nothing to finish, saved nothing, and reported success.

A tenant chosen for a rented home was also left "moving in", because choosing them never began their tenancy.

## Impact

A button that says it worked and asks again teaches a person not to trust any of them.

## Decision

1. **An owner opening the app is enough.** Where a tenant is certainly matched to their own application, the gaps on their home are filled by themselves. The button stays for what could not be.
2. **Only gaps.** Nothing on file is replaced, and an answer a person took away is not put back or offered again.
3. **Living there is living there.** On a home that is rented, not advertised and with no later start date, someone from the old form is a current tenant, not "moving in".
4. **The save finishes the same name the offer read.** With none on the tenancy, the tenancy gets it.
5. **A blank answer is not something to add,** since the record does not keep blanks.
6. **An offer and its save are tested as a pair:** press, read back what was kept, and the offer must be gone.

## Verification

`a-home-is-filled-in-once.test.js`, eight cases, three of which fail on the code before this. Then his own homes, read on the live app.
