# DR-2290: Another applicant was selected, and that is the whole answer

- **Date:** 2026-12-24
- **Status:** Accepted
- **Extends:** DR-2248, DR-2283, DR-0101**
- **re-review:** 2026-12-31

## Context

Darrell: *"Why are we telling people why they didn't get it?... we just say another applicant was selected... we just wont discriminate... period"*, *"We don't do credit checks... we just verify if you're telling us the truth about affordability and learning from past mistakes... then we pick from the group the least risky"*, and *"We want sustainable income from tenants."*

## What was measured

An applicant's own page ended "You may ask us why". The decline letter printed the reason recorded for the family. The steps spoke of credit reports the family does not buy.

## Impact

A private reason, handed to someone turned away, invites an argument over each word of it.

## Decision

1. No page, text or paper to an applicant gives or offers a reason. They read that we chose from everyone who applied, and "another applicant was selected" once someone has been, so the sentence is true when it is sent.
2. The reason stays in our own record, written for us in one line that can be changed. It is what shows the same standard was used for everyone.
3. No credit checks. The app does not tell applicants either way.
4. Each application shows the rent against the income they wrote, and whether their work confirmed it. No share is called too high.
5. If a report is ever bought and counts, federal law requires its own notice (FCRA section 615(a)). That paper names the report company, not our reason, and stays unused until then.

## Verification

`our-home-and-who-is-responsible.test.jsx` and `properties-documents.test.js`: a recorded reason appears in nothing an applicant receives.
