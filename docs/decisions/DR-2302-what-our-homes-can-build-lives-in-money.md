# DR-2302 — What our homes can build lives in Money

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-1166 (building from the ground up), DR-1280 (Money's sections), DR-2288 (our home is ours)

## Context

"Equity and investment is where the wealth comes from... these properties barely provide money... tenants pay off $100000 in 10 years... we borrow against it 80% for a down-payment on a 30 unit new build... to help us level up." Then: "PoeTech has our money tab... integration should be obvious and not undermine the other space." Then: "Modules that work together", and "Integration! Not new."

## What was measured

Each home's value, loan, rate and payment are already kept and already read by Real Estate and Money. Poe Properties already works a bank's limits for a build. Nothing joined the two, so the reason for owning the homes was on no screen.

## Impact

Rent looks small and a home looks like work. What it has become, and how far it is from the next build, could not be seen, so an opportunity could pass unnoticed.

## Decision

1. One calculation (`level-up.js`) over the home records Money already reads. It is a part of **Money, Goals**. No new table and no new tab.
2. A home missing its value or loan is named as missing, never counted as zero. The family's own home is not in it.
3. It says plainly when the homes do not reach the down payment, even paid off, and that the new payment is due whether or not every tenant pays.
4. Poe Properties, Development shows the same piece, bundled the way the properties module is bundled in PoeTech: one component, the same home rows, the same saved plan. The build's numbers are changed in Money.

## Verification

`what-our-homes-can-build.test.jsx`, his own $100,000 example first.

**re-review:** 2027-01-24, once values and loans are filled in.
