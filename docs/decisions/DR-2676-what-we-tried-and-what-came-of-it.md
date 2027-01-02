# DR-2676: What we tried to bring people in, and what came of it

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (a new table beside the client list, and a section on a family screen; sends nothing)
- **Type:** feature
**Area:** migration 0511 (`marketing_tries`), `app/src/lib/marketing-tries.js`, `MarketingTries.jsx`, `CRM.jsx`
**Asked for by:** Darrell, 2027-01-02, 9:09 AM
**Pairs with:** DR-0081 (one client list), DR-0008, DR-1070 and DR-1072 (our own counting, no outside tracker), DR-0140 (test, then
build), DR-0229 (the identity), DR-0235 (Christina's outreach list)

## Context

"Review the DRs! We have to market the app from inside and keep records of what works and doesn't, documentation and tests."
It came from Lesson 682: could AI help Christina find therapy clients in Illinois, and help with homes in Danville?

## What was measured

- The client list holds 3 people, all Moore Divahs orders. TLC has 2 inquiries. Homes have 78 applications.
- 21 lesson shares were opened 31 times. Christina's directory holds 48 places; none has been added to her pipeline.
- A lead says which kind of place it came from, such as "Website". Nothing recorded a try: what was done, for whom, when, and
  whether it worked. Nobody could say what to do again.

## Decision

1. **The way we market, from inside the app:** write down the try; do it; mark who came from it; say how it went and what was
   learned; do more of what worked. What did not work is kept beside what did.
2. It lives on the client list, for each business. It is not a second list of people (DR-0081): a person on the list points at the
   try that brought them, and both counts come from there. A person says it; nothing is guessed.
3. How many it reached is written only if known. Otherwise the page says it was not written down.
4. A promise of a cure, or anything about a client, is refused before it is kept. TLC stays without client details (DR-0008).
5. Nothing is sent, posted or bought from here. No outside tracker and no cost.

## Impact

The next page, letter or sign starts from a record and not from memory. Christina and Darrell read the same one.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | PoeTech, the client list; all five businesses on it | done |
| Every person | Whoever works the client list writes; an owner or admin may remove | done |
| Not in the app yet | TLC's two inquiries sit in their own table and cannot be marked yet | open; re-review: 2027-01-09 |
| Not in the app yet | The 78 home applications do not say what brought the person | open; re-review: 2027-01-09 |
| Not in the app yet | TLC's pages for online therapy anywhere in Illinois, drafted for Christina to approve | open; re-review: 2027-01-06 |
| Every road in | Typed here; a link that marks a person by itself comes with the pages | open; re-review: 2027-01-09 |
| What was already there | The list, pipelines, drafts a person approves, Christina's directory | kept |
| What could be lost | Nothing: leads are unchanged, and their marks use a place they already had | done |
| When it fails | It says it was not saved, and keeps what was typed | done |
| Who watches it | The smoke, 9 tests, the one-list guard | done |
| Signed in as them | Write one try on his phone | open: Darrell; re-review: 2027-01-04 |

## Verification

Smoke 0511: the house reads and writes its own, another house reads and writes nothing, a member cannot erase what did not work.
Tests: only marked people are counted, practice leads never are, and a failed save says so.
