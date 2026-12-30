# DR-2265: The owner sees what the manager and each worker did

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** A (one read-only panel; no table, grant or policy)
**Type:** feature
**Area:** `app/src/modules/properties/team-activity.js`, `team-activity-cloud.js`, `TeamActivity.jsx`, `PropertiesApp.jsx`
**Sent in by:** Darrell, 2026-12-22: "we're able to see what she's doing, and she's not able to see what we're doing. However, unless we say she can see." 2026-12-23: "Do low hanging fruit continuously".
**Reserved:** `refs/heads/reserve/dr-2265` on origin.
**Pairs with:** DR-2222 (check marks and taking access away), DR-2264

## Context

The check marks decide what a manager may do. Nothing showed the owner what she had done.

## What was measured

- `door_events` already records who and when for every change to rent, work, papers, cameras and stays.
- Its read rule follows the record: a person reads the changes on the records they can read. So a manager given a job can already read who changed that job. This panel does not widen or narrow that.

## Impact

The owner had to open each home's history in turn to learn what the manager did that week.

## Decision

- **"What your team did" is on the People tab, for the owner alone.** Each manager and worker who has signed in, what they did last, and the changes under their name.
- **The family's own changes and a tenant's are left out.** It is about the people the family let in.
- **It reads the latest 500 changes**, on request, and says so when a read fails.

## Verification

- `the-owner-sees-what-the-team-did.test.jsx`: who is in and who is not, the words, the owner-only mount, and a failed read.
