# DR-1708: Lesson stories become films and series: the vision as spoken, and what is true today

**Date:** 2026-11-30
**Status:** Proposed (a vision captured as spoken; nothing here is built or switched on)
**Tier:** C when built (GPU time, a public release, likeness and voice consent); this record is documentation only
**Type:** vision
**Area:** none yet. Existing ground: `app/src/lib/story-library.js`, each lesson's `stories[]`, `infra/learn-imagegen/`, `infra/seed-data/2026-06-25-books-to-movies-vision-project.json`
**Sent in by:** Darrell, 2026-11-30, mid-session: "we are supposed to be storing lessons stories somewhere I or BG or Christina can access them for potential scripts and or movies... inspiring series and characters... we are going to do a Samson Movie using your connectors after we come up with the script... we will distribute it inside the PoeTech and Love Corner App's as well as the local church on the video wall... I want a church version for families and kids and another version for the movie that goes to the world... build our characters and movie scenes backgrounds rooms houses etc maybe 1000 each so we can create series I'm thinking 10 separate series... have them integrate after their first seasons to a movie and then back to their series however then you could see any character in any depending on that season's story lines... own the pipeline characters and movies sets... created from our lessons pipeline and our new project management of movies and even short films to explain our classroom lessons." Then, sending the parable "Bragging Rights": "Can we use the two cuda towers at the church to make this a video story for a example of how we will operate?... How long would it take to deliver a 4k short film of this?"
**Narrative:** `docs/99-session-notes/2026-11-30-learn-comprehensive-review.md` (section "The film vision")
**Pairs with:** DR-0579 (the left tower is the AI worker), DR-0012 (live work outranks AI jobs on the right tower), DR-0855 (stories are curated, never auto-published), DR-0076, the three-brakes rule (CLAUDE.md)

## Context

What he asked for:

1. Every lesson story kept where Darrell, BG and Christina can reach it, as source for scripts, series and characters.
2. A Samson film, in two cuts: a church cut for families and children, and a cut for the world.
3. A library the house owns: about 1,000 characters and 1,000 sets (rooms, houses, backgrounds).
4. Ten series. After each first season they meet in one film, then return to their series, and any character may appear in any series after that.
5. Short films that explain classroom lessons, run through the house's own project management.
6. Shown in the PoeTech and Love Corner apps and on the church video wall.
7. First example: "Bragging Rights" (a parable from a lesson) as a 4K short, made on the two church towers.

## What was measured

- Stories live inside each lesson (`stories[]`), labelled parable or testimony. The Story Library takes a member's story to a steward. There is no one place that lists every lesson story for a writer.
- The towers are two RTX 4070 cards, 12 GB each (`infra/device-availability/pipeline-nodes.json`). The left is the AI worker; the right feeds the wall and is often off. Still pictures are designed for the left tower (`infra/learn-imagegen/`). No video model is recorded as installed on either.

## Decision

Nothing is decided here but the record. The first buildable steps, in order: (a) a Story Catalog surface over every lesson's `stories[]`, for the three named people; (b) one measured shot on the left tower, so the 4K estimate is a number and not a guess; (c) the script for "Bragging Rights", for his approval.

## Impact

None on the running app: no code, schema or automation changes. When built, the work is Tier C: tower time, public release, and likeness and voice consent.

## Verification

The two facts under "What was measured" were read from the files named, on 2026-11-30. The 4K timing in the session note is an estimate from general knowledge, not a measurement on these towers.

`re-review: 2026-12-07`
