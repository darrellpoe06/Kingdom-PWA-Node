# DR-2394 — A browser that darkens pages is told to leave our colors alone

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-1170 (each app's own colors)

## Context

Darrell, with a picture of Poe Properties in Samsung's browser: "Colors are all black... only the text changes... fix it!!!!!!" Every circle he picked left the page black.

## What was measured

The app did change color. The browser then painted its own dark mode over it. Turning that off in the browser brought the right colors back on his phone at 9:20 PM.

The same page colors in Chromium with forced dark turned on, read from the picture it drew:

| Color picked | Before | After |
| --- | --- | --- |
| White | 36, 36, 40 | 242, 242, 247 |
| Sapphire | 33, 32, 29 | 250, 248, 244 |
| Rose | 33, 32, 29 | 250, 248, 244 |
| Midnight | 0, 0, 0 | 0, 0, 0 |

## Impact

Anyone in a browser that darkens pages by itself, in every app: a tenant could pick a color and see nothing change.

## Decision

1. Every theme now says `light only` or `dark only`, which asks such a browser to leave the page alone. The older wording stays just before it for a browser too old to know the new one.
2. Samsung publishes no sure way for a page to turn its dark mode off, and a page cannot see that it is on. So a short tip sits beside the color circles, only in Samsung's browser, on a device set to dark, with a light color picked. It says where to turn it off and goes for good on "Got it".
3. The tip is in every app with the circles: PoeTech, The Love Corner, Poe Properties, Moore Divahs, TLC, and the reader.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Whether Samsung's own browser obeys the new wording; the measurement is Chromium's forced dark | agent | open: look on a Samsung phone with the browser's dark mode turned back on; re-review: 2026-12-31 |
| A light page in that browser with no word of why it is dark | agent | closed: the tip |

## Verification

`browser-dark-paint.test.jsx`: every theme carries the wording; the tip shows for the right phone, stays away from everyone else, and stays gone once dismissed.
