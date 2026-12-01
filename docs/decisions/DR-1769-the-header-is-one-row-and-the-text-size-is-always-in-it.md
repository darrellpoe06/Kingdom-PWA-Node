# DR-1769: The header is one row, and the text size is always in it

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (the shell's open header; layout only; no schema, no data)
**Type:** fix
**Area:** `app/src/poe-financial-mvp-v28.jsx` (the open header), `app/src/components/HeaderMore.jsx`, `app/src/__tests__/header-more.test.jsx`, `app/src/__tests__/poetech-door-account-picture.test.jsx`, `scripts/chrome-layout-probe.mjs`
**Sent in by:** Darrell, 2026-12-01, two tablet screenshots at A+ after DR-1735 shipped: "Header didn't save space like required it still is half the page!" Then, with the empty areas circled: "We have a lot of open spaces inside of the header." And: "We can put things on the same row etc... we only need certain things at times and we always need the text size adjusters!!!!"
**Pairs with:** DR-1735 (its re-review: measure at A+ on the tablet and take the next row out), DR-1600 (the picture at the top right), DR-0276 (comfort controls are always reversible), DR-0716 (the A44 bottom block), DR-0076

## Context

**SHOULD.** The open header takes only the room its controls need, uses its full width, and always holds the text-size control (DR-0276).

**ARE (before).** Below laptop width the controls were a right-aligned wrapping block, the account picture stood in its own column to their right, and the wordmark had a row of its own underneath. Every wrapped line left its left side empty, and the picture's column stayed empty all the way down. DR-1735 moved one row (the voice and swatches) behind a button and measured at normal text size; at A+ the header was still about a third of his tablet.

## What was measured

In Chromium on built bundles of main, header open at A+ (Large), signed out: 181 px tall at 901 px wide, of which the open part (above the tabs) was 128 px across five rows of controls; 198 px at 412 px. His signed-in screenshots show the same pattern with more controls: three control rows, a build line and a wordmark row, about a third of the tablet. At Big Print the bottom comfort block was 89 px (two rows).

## Impact

The page being read started below the fold on his tablet, and the controls he touches every day (text size, garage, bell) shared rows with ones he sets once.

## Decision

1. **One row.** The wordmark and tagline sit on the left of the same row as the controls at every width, and the controls flow from the left below laptops (right-aligned from lg, as before).
2. **The picture beside the brand.** Below laptops it sits right after the wordmark, so no column of empty space is left under it. From lg it is top right, as DR-1600 set.
3. **Needed always stays in the row:** the text size (DR-0276), help, the garage, the bell, phone and mail, and the freshness dot (green "Latest", red "Update" when a reload is waiting).
4. **Needed at times is one press away behind More** (the DR-1735 button, renamed): the tier and profile switchers, Subscribe, Install and Share, the reading voice and themes, and the release, date and build line. Everything stays mounted; nothing is removed.
5. **The probe's fold check is made exact.** At Big Print the bottom block is now one row, already within the folded limit, so folding must not grow it; folding must still shrink any block taller than the limit.

## Verification

Measured in Chromium on built bundles of main and of this change, header open, A+ (Large):

| Width | Header before | Header after | Open part before | Open part after |
| --- | --- | --- | --- | --- |
| 901 px (his tablet) | 181 px | 118 px | 128 px | 65 px |
| 412 px (phone) | 198 px | 162 px | 159 px | 123 px |

At Big Print 44, 900 px, the bottom comfort block: 89 px (two rows) before, 48 px (one row) after, with all five text sizes, help and the bell in it.

- `header-more.test.jsx`: 5 pass, including the new rule (always in the row: text size, help, garage, bell, phone and mail, freshness; behind More: tier, Subscribe, Install and Share, voice, themes, build line). Proven to catch: with the text size moved behind More, 2 fail.
- `poetech-door-account-picture.test.jsx` updated to the new placement; `preview-isolation.test.js` keeps the exact sign-in guard (no sign-in on a preview) and passes.
- Header, garage, opener, install, app-door, comfort-bar, feature-presence and reviewer tests: all pass.
- `chrome-layout-probe.mjs --sweep` on the built bundle: 52/52 chrome cases, 16 text-scale cases (escape hatch reachable in both header states), all pass.

**Honest limit.** Measured signed out on a local build: his signed-in header also carries the business switcher, his profile and the garage, which add width to the always row. re-review: 2026-12-03, measure his live header at A+ on the tablet; if the always row still wraps to three lines, take the next control into More.
