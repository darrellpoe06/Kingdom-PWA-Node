# DR-2248: Past applications come in as history, and an applicant sees where theirs stands

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** B (migration 0359: two columns, two functions; no new policy)
**Type:** feature
**Area:** `infra/supabase/migrations-auto/0359-*.sql`; `app/src/modules/properties/past-applications.js`, `PastApplications.jsx`, `application-status.js`, `ApplicationStatus.jsx`, `applications.js`, `applications-cloud.js`, `ApplicationsTab.jsx`, `TenantForms.jsx`, `tenant-form-cloud.js`; `lib/arrivals.js`
**Sent in by:** Darrell, 2026-12-23, from an open application: "Do they see that it's being reviewed when we press that button?" Then: "We have everybody's application who's ever applied inside of our Google Docs space. Can we pull that data... instead of asking our tenants to fill in their information". Then: "We may not want that form... we wanted our own form we already created... just the historical data".
**Reserved:** `refs/heads/reserve/dr-2248` on origin.
**Pairs with:** DR-2214, DR-2246, DR-2247, DR-0101 (fair housing), DR-0158's proof (the application's own id)

## Context

Every mark on an application changed the landlord's screen and nobody else's. And 62 applications since 2020 sat in the family's old form, while the app was about to ask the same people the same questions.

## What was measured

- The old form holds 62 answers and no spreadsheet. The Google connection cannot open a form, so the road is the file the form itself hands over (a .zip with one .csv).
- It never asked for a Social Security number. Nearly every question has a twin in the app's own form.

## Decision

- **The app's own form stays the only form.** Only the history comes over.
- **"Bring in applications from your old form"** on the Applications tab reads the picked file on the device, says what it found, and files it on one press. Each keeps the day it was really sent and every answer: under the app's own question, or else in the words it was asked in. A number that identifies a person or an account is dropped before anything leaves the device.
- **History is quiet.** It rings no bell and waits on nobody; it sits under "Past applications", with a search box. The same file twice files nothing new.
- **A current tenant is not asked twice.** On each home the landlord may pick the application its tenant already sent; theirs is offered first by phone or name. A guess is offered, never filed, and nothing on file is changed.
- **An applicant has a page of their own**: we have it, being reviewed, approved, not this time, withdrawn. The link comes with Send, stays on that phone, and "Text them where it stands" sends it. No reason and no name is ever on it.
- **Text sends from the landlord's own phone.** Marking an application texts nobody by itself.

## Verification

- `0359-past-applications-smoke.sql` in the door-work job: another landlord and a stranger are refused; two in, then none the second time; the real date kept; a stranger cannot mark a new application as history to hide it; the applicant reads the new mark and an unknown id reads nothing.
- `past-applications-come-in-once.test.jsx`: a made-up file in the old form's own words, by .csv and .zip.

## Not done, and why

- **The 62 are not in yet.** The file is downloaded and picked after this deploys. `re-review: 2026-12-24`.
- **Uploaded pay stubs stay in Google Drive**; the application keeps their links. `re-review: 2027-01-06`.
