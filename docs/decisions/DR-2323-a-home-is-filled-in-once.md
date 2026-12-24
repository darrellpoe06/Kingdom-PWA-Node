# DR-2323 — "Fill in this home" is asked once

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2272 (fill every home we already have an application for), DR-2248 (nobody types it twice)

## Context

Darrell, pressing the same red button: "I keep pushing the same button to pull this tenant in, and it keeps making me do it over and over and over and over again. What is going on? Fix it."

## What was measured

Read on his own screen: the home's four answers were saved, and one thing was still "to add", the tenant's whole name. Her first name was on the property, and the tenancy had no name at all. The offer read the name from the property; the save looked only at the tenancy, found nothing to finish, saved nothing, and reported success.

## Impact

A button that says it worked and asks again teaches a person not to trust any of them.

## Decision

1. **The save finishes the same name the offer read.** With none on the tenancy, the tenancy gets it.
2. **A blank answer is not something to add,** since the record does not keep blanks.
3. **An offer and its save are tested as a pair:** press, read back what was kept, and the offer must be gone.

## Verification

`a-home-is-filled-in-once.test.js`, five kinds of home. Three of them fail on the code before this.
