# DR-1741: an area link hands over where it goes

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — the five pills of "Everything in the Learning Zone", and Browse All Lessons
**Type:** orchestration
**Area:** `app/src/lib/learn-destination.js`, `app/src/lib/learn-discover-nav.js`, `app/src/components/ChurchLearn.jsx`, `app/src/components/learn-discover/LearnDiscoverEntry.jsx`
**Pairs with:** DR-1736 (the course half; this closes its §5), DR-1699 (the discovery page), DR-1717/DR-1718 (a tab tap is a visit to its front page), DR-0076 §3
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01: "Fix all links!!!!!!!!!!!!!!!!!!!!!!!! Obviously!!!!!!!!!!!!"
DR-1736 fixed the course links and **named** what it had not fixed. This finishes it.

## What was measured

**Both roads to an area were dead on the same tap.**

1. The **new look's** road was the DOM hunt: open Learn, then poll for its own
   tool chip, 40 tries at 100ms, and click it. Expired in silence.
2. The **classic hint** road could never have covered it either:
   `takeLearnAreaHint` is read in a `useState` **initializer**
   (`ChurchLearn.jsx:4389`), so a Learn already mounted behind the discovery
   page — exactly the reader's journey — never reads the hint again.

**"Browse All Lessons" named no destination at all.** `onBrowseAll={toLearn}`
opened Learn with nothing asked for, so a button carrying a place landed the
reader on Learn's ordinary first screen, Latest.

**A third hazard, found while wiring it:** React runs a **child's** mount effect
before its parent's, so Learn Studio's unfiltered `takeLearnDestination()` would
have swallowed the parent's area before ChurchLearn ever looked.

## Impact

Every link on the Learning Zone's front door lands where its own label says,
whether Learn is mounted or not. No saved place, theme or level is written.

## Decision

1. **The destination carries an area**, validated against `DEEP_LINK_AREAS`; an
   area nobody can land on is **refused** (returns false), not posted and dropped.
2. **ChurchLearn subscribes and runs its own `onTool` body** — the same thing a
   tap on the chip does — so the chips need no new prop.
3. **Two takers, one store:** `takeLearnDestination(now, { want })` keeps the
   studio to a place and ChurchLearn to an area; neither swallows the other's.
4. **Browse All Lessons goes to Browse**, by the same handed-over road.

## Verification

- **Proven to catch, twice.** Disabling the ChurchLearn hand-over fails **3 of
  11** cases — each landing on `learn-area-tab-latest`, the measured "nowhere
  specific". Restoring `onBrowseAll={toLearn}` fails the real-button case with
  `expected null to match object { area: 'browse' }`.
- **The reported surface is the case:** the test asserts all five `ACCESS` pills
  by id, and clicks the real `ld-browse-all` on a real `LearnDiscoverEntry`.
- **16 cases green** across the two link files; lint clean.
- **The number was RESERVED, not picked:** `claim-decision-number.mjs --reserve`
  took DR-1741 as a ref on origin.
