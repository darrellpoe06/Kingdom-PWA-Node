# DR-2333 — The blocked checks run inside the house

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell ("Fixed? Gap analysis...")
- **Extends:** DR-1904 (a runner in the house needs no key), DR-1916 (a lane may not call a tool the house lacks), DR-2326

## Context

A gap analysis asked which background checks were red, and why, grouped by cause.

## What was measured

- 29 workflows were red. **24 failed at one step:** a hosted runner joining the tailnet, dead since 2026-10-28.
- DR-1904 had the answer on 2026-12-15 and a date, 2026-12-22, to use it. Seven lanes moved. The date passed and nothing read it.
- Moved and run from the house on 2026-12-24: 17 answered green, on the NAS itself, within the hour.
- **Two new faults came with the move.** The house has no `gh`. And 11 lanes checked out part of the code into a folder the house keeps, so the next lane found its scripts missing.
- What the reopened road said the same hour: the left tower does not answer, so 115 lessons wait on one writer; 5 shipped in the last day. No member's lesson waits for review. `rentals.monthly_rent` may not be empty, so the import repair (DR-2331) is needed.

- Tests ran only on London time. On Champaign time a payday after the November clock change came out one day early (`recurring-payments.js`).

## Impact

For two months those checks could not say whether the house was well.

## Decision

1. The 24 lanes run on `house`. Pull requests and the deploy stay on hosted runners (DR-1904).
2. The one join door brings `gh` (by its published sum) and Node, and puts back any missing file.
3. A house lane checks out all of the code. The tools guard fails one that does not.
4. **A tower busy writing is a working writer.** The builder's check no longer calls that dark.
5. The daily wall test (`rls-isolation`) reads the hosted copy, not the database the app uses. It says so when quoted.
6. **Somebody outside listens.** A check in the house waits, and says nothing, if the house goes dark. `scripts/house-answers.mjs` runs outside with the deploy check and opens an incident after 45 silent minutes.
7. A count of what waits can be read from the real database (`sovereign-read`, `waiting`). Counts, no words.

## Verification

Runs of 2026-12-24 on `claude/checks-come-home`: libraries, system flow, voice-lite, MCP, photos, cameras, announce, scribe, tax upload, property photos, operations queue, NAS, feedback, intake, video reach, the public shelf and the database reading. Still red, a true finding: the voice engine, whose package wants a newer Python. re-review: 2026-12-27.
