# DR-2471 — The TLC door wears powder blue and navy, and its home leads with scheduling

- **Status:** Accepted (the practice approved the preview and asked for the merge, 2026-12-28)
- **Date:** 2026-12-28
- **Declared by:** Darrell (the approved direction: "airy, elegant, calming, professional... soft powder blue, deep navy blue, crisp white, and subtle champagne-gold accents")
- **Amends:** DR-1156 (ivory & forest), DR-1171 (the home's shape). DR-1170 and DR-1197 stand.

## Context

The TLC door already has one design system: the `tlc` theme (`lib/theme-css.js`) and the class strings in `lib/tlc-ui.js`. Every TLC screen (the door, welcome, sign-in, Mental skills, hiring, onboarding, Team, Inquiries, Client Growth, Revenue, the Assistant) draws from them, so a palette is one decision.

The brief names six client cards and also says to show only what is connected.

## What was measured

- 19 `Tlc*` components and the door draw from one theme and one set of class strings; the tests pin that no new color literal enters them.
- Of the six cards: appointments (the live scheduler), the care team and Mental skills exist. A client's forms, billing and messages do not live in this app (no PHI here, DR-0003).
- Contrast: ink 14.76 on the field, 15.75 on a card; muted 5.86 / 6.25; white on navy 12.38; accent text 7.40 / 7.89; gold text 5.44; champagne 1.95 (why it is never text).

## Impact

A client meets an airy blue-white door that leads with scheduling. Staff screens take the same finish with no change to what they do. No route, gate, table, sign-in, role or billing path changed.

## Decision

1. A second theme, `tlcblue` ("TLC · powder blue & navy"), is the door's first look. Ivory & forest stays in the picker. A device that chose a look inside the door keeps it (DR-1170).
2. The home leads with **Schedule a telehealth session**, opening the practice's scheduler.
3. The six cards live in `lib/tlc-home-cards.js`. A card is drawn only when it has a real place to open. Forms & Documents, Billing & Payments and Messages & Updates open the practice's client portal and appear when `TLC_BRAND.portalUrl` holds its address; it now holds the portal address the practice's website links to, so all six are drawn.
4. The brand lines lead the welcome and the header: Therapy • Support • Growth; Compassionate, Culturally Responsive Mental Health Care; Christ-Centered if Desired. The home says everyone is welcome. The existing tagline and the KJV line stay.
5. Champagne is ornament only (a stroke, a fill, a rule), never a text color.
6. Rebuilt the same day to the practice's reference image as the blueprint: the hero (hydrangeas left, the sofa right, the gold heart-and-leaf mark, italic TLC, the motto, the gold-outlined care line, the navy faith pill); the wide light scheduling card (video mark, gold rule, round navy arrow); gold-ringed icon cards with a gold underline; a navy bottom bar with a gold edge; the whole name on a phone; the floating comfort controls small and see-through while idle on a phone; telehealth only; the team line in place of the clinician's name in the blurb.

7. Corrections on the practice's approval of the look (2026-12-28): the practice is presented as a team of licensed professionals, Christina Poe, LCSW among them as an active treating clinician (roster, provider option and the 7 count unchanged); faith integration reads "if desired" wherever it is named, with one plain line on the home that it is never required; "in-person" is gone from the TLC lines on the operator tab, the family banners and the Moore door (telehealth). The records system is TherapyNotes and the scheduler Acuity, and the staff handbook and hiring notes now say so. Every service line opens with "Telehealth".

## Verification

- `the-tlc-door-wears-powder-blue-and-navy.test.jsx` (14 cases, two proven-to-catch); the door suites retargeted, not relaxed; contrast and legibility guards PASS.
- Observed in a browser at 344 and 690 (a Galaxy Z Fold shut and open), 390, 820 and 1440 px: zero page errors, zero horizontal overflow.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| The door, welcome, home, Mental skills, Join the team, sign-in | ivory & forest | powder blue & navy, observed in a browser: closed |
| Signed-in staff screens (Inquiries, Client Growth, Revenue, Training, Team, Assistant, Onboarding) | ivory & forest | same remap, not observed in a browser (the sandbox cannot reach the database): open, re-review: 2027-01-04 |
| Forms & Documents, Billing & Payments, Messages & Updates | not in the app | drawn, each opening the TherapyNotes client portal the practice's own website links to: closed |
| The hero pictures | none | two crops of the practice's own reference image (hydrangeas, sofa), 2x upscaled, so soft at desktop size; a full-size original would replace them: open, re-review: 2027-01-04 |
| The reference's bell and its Appointments / Telehealth / My Team / Profile bar items | not in the app | not drawn (no connected screen); the bar keeps the door's real sections: open, re-review: 2027-01-04 |
| Headshots, profiles and the scheduler link in production | unverified | read from a GitHub runner: 7 headshots, 7 profiles, the scheduler and the website all answered 200: closed |
| The staff handbook and hiring notes name SimplePractice | as written | TherapyNotes for records, Acuity for scheduling, pinned by the hiring tests: closed |
| The portal page itself | unverified | its address is the one the practice's website links to; the page was not opened from here (no route): open, re-review: 2027-01-04 |
| Install icons; the operator tab's own copy of the brand lines | forest; old lines | unchanged: open, re-review: 2027-01-04 |
