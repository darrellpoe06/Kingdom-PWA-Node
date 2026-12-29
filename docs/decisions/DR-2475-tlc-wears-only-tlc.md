# DR-2475 — TLC wears only TLC: its own palette, on the door and inside PoeTech

- **Status:** Accepted 2026-12-28: previews shown, then merge and deploy asked for
- **Date:** 2026-12-28
- **Declared by:** the practice ("TLC should have its own theme without changing the appearance of any other FOS application")
- **Amends:** DR-2471, DR-1170, DR-0524 (inside TLC only)

## Context

The practice saw dark brown, black, burgundy and red where the approved look is powder blue.

## What was measured

- A fresh visitor on production got `tlcblue` at five screen sizes.
- The door obeyed any palette saved inside it: `night` drew red on black; `cream` drew the base brown and burnt red.
- The TLC tabs inside PoeTech sat under the family theme, dark ones included.

## Impact

Inside TLC only. Other doors and the family app's own palette choice are unchanged.

## Decision

1. The TLC door is locked to `tlcblue`: no palette picker, text size stays, saved palettes are ignored.
2. TLC screens inside PoeTech are boxed in `tlcblue`; its rules are repeated one attribute deeper so they win there.
3. Colors: powder #DCECF5, soft white #FAFCFE, navy #183B56, gold #C5A574, cream #F7F4EF.
4. Burgundy, brown and burnt red left on TLC screens are repainted.
5. Staff tools sit under "Practice administration", apart from the client's cards. Role gates are unchanged.
6. A clean app bar; brand said once; scheduling in the hero; wider desktop; large clinician portraits.
7. On phones the clinical team and services open on demand. Join the team lives under Careers.
8. Client Growth and Revenue open on an office with no inquiries (they crashed); Revenue says there is nothing yet.

## Verification

- `the-tlc-door-wears-powder-blue-and-navy.test.jsx` pins the looks and the nested rules.
- `tlc-office-tabs-open-with-no-inquiries.test.jsx` pins the office tabs.
- Client and staff screens were previewed with a stand-in sign-in and empty data.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Signed-in staff screens against real records | not observed | previewed with empty stand-in data only: open, re-review: 2027-01-04 |

## Addendum (2026-12-28): Jeffrey Boyd joins the care-team list

The practice confirmed Jeffrey Boyd is a current clinician and asked for the card. The list is now eight. The headshot is bundled with the app (`app/src/assets/tlc/`). Boyd has no profile page yet, so the card opens the same general team page as other clinicians without one. The specialty wording (adult therapy, trauma-informed) is a first draft for the practice to confirm. Online scheduling is managed in Acuity and was not changed.
