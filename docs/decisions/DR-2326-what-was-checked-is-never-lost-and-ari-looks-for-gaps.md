# DR-2326 — What was checked is never lost, and Ari looks for gaps

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-1202 (a link becomes what it was sent for), DR-0622 (connected is not answered), DR-0621 (a flag is where the work starts)

## Context

Darrell, of the box "Features for the PoeTech App" in Research: "How does that work? And does it work or does it not work? Because that's what I did in this situation." Then: "go back and look at that for all of the different previous requests when I checked it, so that way we can have that be things that we already know we want." And: "This is what I mean by workflow gaps. [Ari] should be doing this, which is our local AI, as well as you. Workflow gaps should be found and fixed perpetually."

## What was measured

- The box filed a row tagged `tell-poetech`. No screen, job or session reads that tag. The registry had said so since 2026-09-24, with a date of 2026-10-01 to look again, and nothing acted when it passed.
- The other door that files one was given a second road, to the feedback list, that same day. This door was not.
- His video about a small database that runs in the browser (L548) became a lesson, and the request to use it was in no record.

## Impact

He asked, the app said it was filed, and the people who build never heard it.

## Decision

1. **A checked box lands on the feedback list** the moment its request is filed, by the database itself.
2. **Every earlier one is put there, dated the day it was asked,** and so is one that was checked and never filed. None twice.
3. **Ari looks every fifteen minutes** at each line work waits on: requests, notes, research, lessons. What can be put right by itself is put right; the rest is kept until it settles.
4. **It is shown** to the owners on Research and the ops board, and to building sessions on one rolling issue, `workflow-gap`: names, counts and dates, never a word anyone wrote.
5. **A session reads that issue first** and works it before new work of its own choosing.

## Verification

`0384-nothing-checked-is-lost-smoke.sql`; `nothing-checked-is-lost.test.jsx`. Re-review 2026-12-31: what the first look found live, and the four other registry gaps past their dates. Ari drafting the fix with the house model is weighed then, with its brakes.
