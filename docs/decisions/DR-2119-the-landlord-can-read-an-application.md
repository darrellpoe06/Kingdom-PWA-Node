# DR-2119: An application that was sent can be found, read and decided by the landlord

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** B (a new landlord tab that shows applicants' own answers and records a screening decision; no schema, no public copy, no money)
**Type:** fix
**Area:** `app/src/modules/properties/applications.js` and `ApplicationsTab.jsx` (new); `applications-cloud.js` (new: `loadApplications`, `patchApplication`); `model.js` (`MANAGER_TABS`); `PropertiesApp.jsx`
**Sent in by:** Darrell, 2026-12-20, from the landlord's screen on 805 North Prospect Avenue: "Tenant application can't be found?!!!!!", then "Already submitted today... we need that data and workflows to be flawless... make sense?"
**Reserved:** `refs/heads/reserve/dr-2119` on origin.
**Pairs with:** DR-0101 (the fair-housing guardrail), DR-0902 (the Apply button opens the application), DR-0076, DR-0621

## Context

Someone applied today. He opened the landlord's app to read it and found twenty-one tabs, none of them for applications.

## What was measured

- **The table had one caller in the app, and it writes.** `rental_applications` appears in `app/src` (outside tests) in `cloud.js` `submitApplication` only: an INSERT. Nothing selected from it.
- **The database was ready.** Migration 0152 grants SELECT and UPDATE to the instance's own people and to a manager holding `application.review`, and holds two checks: no SSN or driver's license in `answers`, and an approval or decline must carry a reason of ten characters or more.
- **The capability existed with no tab behind it.** `application.review` is in `ROLE_CEILING.manager` and in the default manager invite; `config.js` lists "application review" as phase P6, not built.
- **Today's row was not read by me.** The live database is on the NAS; this sandbox has no route to it.

## Impact

Every application since the public form opened was saved and seen by nobody. An applicant who hears nothing goes elsewhere, and a door stays empty for want of a screen.

## Decision

- **An Applications tab in the landlord's row**, after Doors, gated on `application.review` (the owner holds it by being the owner).
- **Every application he may read, waiting ones first, newest first:** the name, the door, when it was sent, where it stands.
- **Opened, it shows everything sent:** phone and email as links, and each answer under the question that asked it. An answer stored under a key the form no longer has is still shown, under its stored key.
- **Where it stands is recorded there:** being reviewed, approved, declined, withdrawn. Approve and decline ask for the criterion; `screenDecisionReason` refuses a reason resting on a protected class before the write, and the database refuses it again. Who decided is stamped from the session.
- **A read that fails says so** and never says "none". After every write the rows are read back. Reads and writes answer inside 15 seconds or say they did not.

## Verification

`the-landlord-can-read-an-application.test.jsx`, 11 cases: the order and door names; answers keeping their questions; decisions refused without a criterion or on a protected class; the read asking the table newest first and returning a refusal as a failure; the decider stamped from the session; the tab in the owner's face and mounted; the opened row; a refused save said with the row unmoved; a failed read never reading as none (proven to catch: with that check removed, 1 of 11 fails). The 71 test files touching tabs, the shell and the data layer: 943 of 943.

## Not done, and why

- **Today's application was not seen by me on the live database.** `re-review: 2026-12-21`, on his opening the tab.
- **Nothing tells him when one arrives.** He must open the tab. A push or text on a new application is the next piece. `re-review: 2026-12-23`.
- **Approval does not start the tenancy.** He still invites the tenant on People. `re-review: 2026-12-27`.
- **The applicant is told nothing by the app**; 0152 has the decision reach them from a person. `re-review: 2027-01-06`.
