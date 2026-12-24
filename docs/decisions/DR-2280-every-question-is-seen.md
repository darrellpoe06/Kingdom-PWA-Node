# DR-2280: Every question is seen, and what we need is marked Needed

- **Date:** 2026-12-23
- **Status:** Accepted
- **Amends:** DR-2247 (nine answers), restores DR-1199 (landlords)
- **re-review:** 2026-12-30

## Context

Darrell: *"there's some sort of drop down that makes it confusing, so applicants don't fill out all the information... make sure that everybody sees all the information"*, *"We need the information we need... we wanted those to be obvious"*, *"4 personal references... minimum 2 family"*, *"the last 5 years is what we prefer... mandatory for just 1 landlord"*.

## What was measured

DR-2247 folded every optional question that same morning. Two applications then arrived with seven answers each: no landlord number, reference, income or background.

## Impact

Nobody could be evaluated from what was sent, and the applicant did not know anything was missing.

## Decision

1. Nothing is folded. Needed answers carry the word Needed until they are given.
2. Needed: one landlord; two family references; what pays the rent; the background questions. Up to four references and four homes.
3. An earlier home is asked for while the ones given come to less than five years. With no landlord now, the last one is needed.
4. "None" is an answer: no job, no landlord.
5. Before it goes, what is blank is listed. Sending it so is their choice, and the landlord sees that it was.
6. An applicant can finish what they sent from their own link (0363). Blanks fill; what they said never changes.

## Verification

`properties-intake.test.js`, `an-application-is-seen-whole-and-worked.test.jsx`, `0361-application-work-smoke.sql`.
