# DR-2307 — We edit our own listings, in the app, with or without AI

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-0977, DR-1003, DR-1020 (what a card says), DR-0157 (he orders his own shelf), DR-2303 (a handoff is part of done)

## Context

"We should also be able to edit that listing ourselves. Like me asking you to do it is one thing, but our managers and people should be able to do that within the app. It should just be a place where we can edit what it's saying, where it's saying it at, almost like a website back end... with or without AI."

## What was measured

- Taking one sentence about pets off the listings took a code change, a full check run and a deploy.
- Of the card's lines, the note had no box anywhere in the app although the database had held a place for it since 0152. Utilities, shared home, short stay and address wording were written into the code. Nothing could be moved, reworded or left off.
- An invited manager is not a member of the household's space, so the database refused a manager's edit to a home.

## Impact

The family could not change its own advertising without a programmer.

## Decision

1. **"Edit the listing" on every home.** Name, rent, who pays utilities, the note, what the building offers; every line moved, reworded or left off; lines of our own; one tap back to the usual. The real card is drawn beneath, as a visitor gets it.
2. **Only what was changed is kept** (`rentals.listing_lines`). A price is never frozen in words: when the rent changes, an edited card still says the right rent.
3. **Owners, their household, and an invited manager on the homes they were given** may save (`save_listing`, 0373). It writes the listing's own columns and nothing else, and each edit is noted on the home.
4. **One line cannot be left off:** that a home is shared (DR-0952). Its words can change.
5. **Words that can cost us are named beside the box and never block:** who a home is "for", vouchers, religion, and pets (DR-2306).
6. **The standard for new surfaces:** words the public reads are the family's to edit in the app. A sentence only code can change is a gap.

## Verification

`we-edit-our-own-listing.test.jsx`, and the 0373 smoke: a stranger, a visitor and a manager of another home are refused; an unadvertised home's words stay private.

**re-review:** 2027-01-07: which lines people reword most, and the next public words still only in code (the home page, the application, the shared-link preview).
