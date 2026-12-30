# DR-2429 — Every word on every screen can be read, and a picture stands where a letter did

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell
- **Extends:** DR-0239 (what comprehensive means), DR-1330 (every surface is opened), the contrast guard

## Context

After the highlighter was found drawing black on black, he asked for the whole app to be gone over slowly, and why there would ever be a gap like that. Every gate was green because each gate read one table; an ink written inside a component is in no table.

## What was measured

- All 71 registered screens, in all 12 looks, as a visitor and inside the sample family: 1,704 pages, 189,108 words.
- 15 kinds of text could not be read (under 2.6 to 1), on the church home page, Scripture, Your Data and the locked screens. All are fixed.
- In the red, blue and heritage looks an outlined button turned the color of its own words under a mouse. One rule fixed every one.
- The Institute's welcome and the Life Hub's newest message drew a letter for a person whose picture we hold.

## Impact

Everyone, most of all on the dark looks and the church's own red.

## Decision

1. `scripts/e2e/readable-sweep.mjs` opens every screen, puts on every look and measures every word against what is truly behind it. It runs on every push. A word under 2.6 to 1 stops the change.
2. It is proven to catch: a planted word in the page's own color must fail it, on every run.
3. A person's own picture stands wherever a letter stood for them. The letter stays only when there is no picture.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| 283 kinds of text are readable but faint (under 4.5 to 1) | agent | open: raise them, faintest first; re-review: 2027-01-05 |
| Screens only an owner or a manager can open were measured locked | agent | open: measure them signed in to a test database; re-review: 2027-01-10 |

## Verification

The sweep itself, `a-picture-where-a-letter-stood.test.jsx`, and the theme suites.
