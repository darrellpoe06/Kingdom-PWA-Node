# DR-2322 — The Properties tab inside PoeTech wears the Poe Properties look, and anybody can change it

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2297 (each app keeps its own look), DR-1155 (the tab opens on the front door)

## Context

Darrell, with both on screen: "I like the red look on the Poe Properties App... how do I get that inside the PoeTech App tab?!!!! Also default this look!!!!!!" Then: "How can we change it or users change it... Too..."

## What was measured

- The tab wore whatever PoeTech wore, in green, and only its front door had the red.
- Putting the look around the tab was not enough. Two looks write rules of equal weight, and the one written later in the sheet won, so PoeTech's maroon painted over the black.

## Impact

One place, two faces. He could not have the look he liked where he works.

## Decision

1. **The whole tab, front door and Edit, opens black and red.** So does the notice about waiting rental forms.
2. **Colors, at the top of the tab,** offers every look the app has, black and red first. Each person's choice is their own and stays on their device.
3. **One choice for Poe Properties,** in the tab and in its own app. PoeTech's colors around it do not move, either way.
4. The inner look's rules carry one class more, so it wins without touching anything outside.

## Verification

`the-properties-tab-wears-its-own-look.test.jsx` reads the painted color of a card inside and beside the tab. Re-review 2027-01-24 with DR-2297's contrast measure.
