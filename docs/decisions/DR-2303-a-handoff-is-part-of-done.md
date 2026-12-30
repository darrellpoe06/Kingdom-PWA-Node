# DR-2303 — A handoff is part of done

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-0621 (hold the hand of the process), DR-0622 (every output seeds the next), DR-0075 (perpetual improvement)

## Context

"We have a lot of gaps! Integration gaps... why? Fix that!" and "Handoffs are the new standard. How well do we actually do integration after building? Ways, DRs and documentation of this. With perpetual solutions and iteration to best based on data and feedback, from our sources inside and outside of the modules." And: "Integration! Not new... low hanging fruit inside the workflows."

## What was measured

From our own registry, 2026-12-24: 284 steps. 172 name the next step, **112 name none**, and 28 write what no other step reads. In Poe Properties, 23 steps: 12 name none and 10 are read by nobody. The check for DR-0622 accepted a blank. One declared handoff was false in use: approving an application moved nobody into the home, although the part that fills a home from an application already existed.

## Impact

Every gap is a person carrying information by hand from one screen to the next, or typing it twice, or not knowing it was there.

## Decision

1. **Done includes the handoff.** A piece is not done until the next step picks up its output without a person retyping it.
2. **A blank fails the build.** Each step names the next (`seeds`), or says why it stops (`ends`). The 112 are in `scripts/handoffs-owed.json`, a list that only shrinks.
3. **A handoff is proven by a test that carries real information across it**, and by live rows (`system_flow_proof`, every 6 hours). A line in a registry is a claim.
4. **Join what we have before building anything new.** Look for the part that already does it first.
5. **Iterate from data and feedback.** The next gap to close is chosen by the live counts, by what people report in the app, and by what a crew, tenant or applicant had to ask us for.
6. First one closed: approve, then one tap sets up the home from their application (tenancy, answers, invitation, ad down). Someone still living there is never written over.
7. Second one closed: what we paid a worker is written once, on the job, starting at the price they gave. It goes to the books on that home and into the 1099 total by itself, and is tied to the bank's own row when that came in first (0372). A tenant, a worker and a manager never see it.

## Verification

`system-flow-graph.test.jsx` (a blank is caught, the list cannot grow) and `approved-hands-off-to-the-home.test.jsx`; `job-pay-reaches-the-books.test.jsx` and the 0372 smoke.

**re-review:** 2026-12-31, and weekly until the owed list is empty: how many left, and which were closed.
