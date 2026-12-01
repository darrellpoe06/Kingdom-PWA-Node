# DR-1710: fixing the tab that was reported is not fixing the bug

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — every church tab, and the section strip 57 surfaces share
**Type:** orchestration
**Area:** `app/src/lib/surface-home.js` (renamed from `learn-home.js`), `app/src/components/SectionTabs.jsx`, `app/src/components/shell/LoveCornerHeader.jsx`, `app/src/poe-financial-mvp-v28.jsx`
**Pairs with:** DR-1709 (the Learn-only first pass this corrects), DR-1499, DR-0061, DR-0076 §3, DR-0239
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

DR-1709 fixed the dead tab tap Darrell reported on Learn. Seeing it, he answered:
"Records?!!!!!!! Fix it...." He was right. The bail-out DR-1709 diagnosed is not
a fact about Learn, it is a fact about TABS — and the fix guarded on
`id === 'learn'`, leaving the identical dead tap on My Record and every other
tab. I fixed the instance that was reported and left the class.

## What was measured

`go()` and the tab strip both end in `setChurchView(id)`, so EVERY tab that is
already current bails out of the render, not only Learn.

My Record keeps its section in **`SectionTabs`**, whose `activeState` is seeded
once from `defaultId` (`"record"` there) and never reset. **57 components mount
it**, so the symptom had 57 addresses and the first fix covered one.

The ask can safely be global: only the surface the reader is ON is mounted, so it
reaches that surface's strips and no other tab's.

## Impact

Every tab now does what it looks like it does, on 57 surfaces at once, rather
than one tab per complaint. Darrell stops being the regression suite for a class
of bug the code could answer in one place.

## Decision

1. **The request is general.** `learn-home.js` becomes `surface-home.js` and
   `requestSurfaceHome()` fires on EVERY tab tap — one mechanism, not a growing
   list of per-tab special cases.
2. **`SectionTabs` takes it**, returning to the id its own initialiser would
   choose (`defaultId`, else the first section), so each surface goes to ITS
   front page rather than a hardcoded one.
3. **A controlled strip is left alone.** With `activeId` the owner drives it, so
   resetting our unused inner state changes nothing.
4. **No per-tab guard may come back.** A case fails on
   `if (id === '<anything>') requestSurfaceHome()` in either road.

## Verification

- **Behaviour, not just wiring:** the real primitive is mounted, driven off its
  default, asked, and must come back — and the revert is proven: tearing
  `subscribeSurfaceHome` out of `SectionTabs` fails **2 of those 4** cases.
- **The reported regression is itself a case:** restoring either `id === 'learn'`
  guard fails the suite, as does removing the subscription. 15 cases green.
- **Corrected in flight:** my first mount used `content:` where the documented
  section shape is `{ id, label, render }`, and my first "PROVEN TO CATCH" case
  asserted that nothing changes when nothing happens — a tautology, now renamed
  to what it is, with the revert carrying the proof.
