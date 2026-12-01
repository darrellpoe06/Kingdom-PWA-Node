# DR-1709: a tab tap is a visit to its front page

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — the Learn tab, the surface every member meets
**Type:** orchestration
**Area:** `app/src/lib/learn-home.js` (new), `app/src/components/shell/LoveCornerHeader.jsx`, `app/src/components/learn-studio/LearnStudio.jsx`, `app/src/components/learn-discover/LearnDiscoverEntry.jsx`, `app/src/poe-financial-mvp-v28.jsx`
**Pairs with:** DR-1606 (where a visit opens), DR-1664 (the studio for every member), DR-1499 (a live listener is the consumption), DR-0061 (the reality trace), DR-0076 §3
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01, from the live app with the ALL menu open ON Learn:
"Clicking the learn tab does not take a user to the same front page...!!!!!!!"
He was inside a lesson, opened ALL, tapped the Learn tile — which the menu marks
as the page he is on — and landed back in that same lesson.

## What was measured

The tile and the church tab strip both end in `setChurchView(id)`. Tapping the
tab you are ALREADY on sets that state to the value it holds, so React **bails
out of the render entirely** and the Learn surface is never touched; the menu
still closes, so the tap LOOKS like it worked. The premise was checked, not
assumed: `LoveCornerMenus.jsx` renders `aria-current={churchView === id ?
'page' : undefined}`, the gold tile in his screenshot — Learn was current.

Learn's own idea of "a visit" compounds it: `useLearnLanding` decides where a
visit opens ONCE per mount, and Learn Studio holds the open lesson, shelf and
course in component state. A tab tap is a new visit to the reader and no visit
at all to the code.

## Impact

The tab does what it looks like it does. A reader deep in a lesson can get back
to the Learning Zone the way everyone expects — by tapping the tab they are on
— instead of hunting for an in-page back link.

## Decision

1. **A Learn tab tap ASKS Learn for its front page** — `lib/learn-home.js`, the
   store/request/subscription shape of `church-home-section.js`, with DR-1499's
   rule that a live listener consumes the request so it cannot replay staleley.
2. **Both roads ask:** the Love Corner menu and bar (one `go()`), and the strip.
3. **The surfaces close what NAVIGATION owns** — the open lesson, the shelf, the
   course, the search box — and the Zone's door returns to the Zone.
4. **Not a remount, and the saved place is NOT cleared.** Remounting would also
   drop read-aloud mid-sentence and a half-finished quiz, which the reader never
   asked to lose. Going home is not forgetting: "pick up where you left off"
   (`learn-resume.js`) is the way straight back.

## Verification

- **Proven to catch, four reverts, each measured:** the header not asking, the
  studio not closing the lesson, the door not returning to the Zone, the strip
  not asking — one failing case each, then restored to 9 of 9 green.
- **One of those four caught a weak assertion of mine first:** the door check
  searched for `setMode('discover')`, which the back button has always had, so
  it passed with the subscription torn out. It now pins the listener itself.
- **Lint clean**, after a JSX comment of mine broke the map's single-expression
  return — caught by lint, not by review. 38 existing Learn cases still pass.
