# DR-1735: The open header uses less space

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (the shell's open header; layout only; one device preference; no schema)
**Type:** fix
**Area:** `app/src/poe-financial-mvp-v28.jsx` (the open header), `app/src/components/HeaderMore.jsx` (new), `app/src/__tests__/header-more.test.jsx` (new)
**Sent in by:** Darrell, 2026-12-01, a tablet screenshot with the header open filling the top of the screen above the Learning Zone: "The header should be able to be using less space... make sense?"
**Pairs with:** DR-1046 (a device opens with the header collapsed), DR-0276 (comfort controls are always reversible), DR-0716 (the A44 bottom block), DR-0075, DR-0076

## Context

**SHOULD.** The open header takes only the room its controls need.

**ARE.** Open, it was four stacked parts: the control row (wrapping to two or three lines), a line of reading voice and twelve theme swatches, a three-line release / date / build block, and the wordmark with its tagline on a row of their own.

## What was measured

In a real browser on the dev build, header open, the church Learn page, normal text size:

| Width | Before | After (voice and colors closed) |
| --- | --- | --- |
| 901 px (his tablet) | 307 px | 255 px |
| 412 px (phone) | 328 px | 276 px |

His own screenshot is at a larger text size, where the voice-and-swatches line and the build block each wrapped to a row of their own.

## Impact

With the header open, a tablet gave more than a third of its screen to controls a person sets once, and the page being read started below the fold.

## Decision

1. **Voice and colors are one press away.** `HeaderMore.jsx` wraps the reading-voice picker and the theme swatches behind a button labelled "Voice & colors" in the same row. Closed they are hidden but stay mounted; open they sit where they were. The choice is remembered on the device (`poe-header-more`).
2. **The text-size control stays in the row, always.** It is the way out of big text (DR-0276) and is never tucked away.
3. **The wordmark and its tagline share one line** below large screens, and the wordmark is one step smaller there.
4. **Release, date and build read as one line** below large screens.
5. **The header's own padding and row gaps are halved.**

## Verification

- Measured before and after in Chromium at 901 and 412 px wide (the table above).
- `header-more.test.jsx`, 4 cases: closed is hidden, mounted and labelled; pressing shows the controls and pressing again hides them (proven to catch); the open choice is remembered; the shell puts the voice picker and theme swatches inside it and the text-size control outside.
- **Honest limits.** Measured at normal text size on the dev build, not at his A+ size on the live build. The control row itself still wraps at tablet width. `re-review: 2026-12-03`, measure the live header at A+ on the tablet and take the next row out if it is still tall.
