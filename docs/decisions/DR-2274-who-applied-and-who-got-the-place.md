# DR-2274: Each home shows who applied, who got it, and who lived there

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-2119 (applications), DR-2248 (past applications), DR-2272, DR-2273
- **re-review:** 2026-12-30

## Context

Darrell: *"We should be able to see who applied and who got the place.. and their history... whatever we have should show making us manage better... because we documented it."*

## What was measured

Applications were shown on one page and tenancies on another. Nothing said what came of an application, and a home's own history never named the people who applied for it.

## Impact

The record existed and could not answer the question it was kept for.

## Decision

1. A home's Timeline and History open with its people: who lives there now, who lived there before, and everyone who applied, with the whole application one press away.
2. Each application says what came of it. "Got the place" needs a tenancy; an approval alone reads Approved.
3. An old application with no tenancy reads "No tenancy on record", never declined.
4. The Applications page lists every home with its people.
5. A match is by phone, full name, or first name for the same home. Two phone numbers are two people.
6. Who may read an application is unchanged (0152). Someone who may not is never told that nobody applied.

## Verification

`who-applied-and-who-got-it.test.jsx`, with made-up people.
