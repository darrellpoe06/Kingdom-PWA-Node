# DR-2214: An application gets through: it sends, it belongs to the landlord, and he is told

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** B (a database trigger on insert, and a one-door address correction; no new table, column, grant or public copy)
**Type:** fix
**Area:** `app/src/modules/properties/cloud.js` (`submitApplication`), `new-id.js`, `ApplicationsTab.jsx`; `components/PoePropertiesWelcome.jsx`; `lib/arrivals.js`, `lib/arrivals-watch.js`; migrations 0355 and 0356
**Sent in by:** Darrell, 2026-12-22: "This says Danville instead of Champaign... is this tab the same as the Poe Properties App?... Also can a tenant or future tenants apply and get through to us yet?!!!!!", with two pictures of the form, its boxes black with black words. Then: "Integration and workflows that work... everything should be integrated and secure modules".
**Reserved:** `refs/heads/reserve/dr-2214` on origin.
**Pairs with:** DR-0902 (found the dead letter), DR-2119 (the Applications tab, carried here from #3300), DR-0101 (fair housing), MODULAR-EXTENSIBILITY, DR-0621

## Context

DR-0902 wrote down that nobody reads an application. DR-2119 built the tab that would, and its pull request stopped on red tests, so it never shipped. Neither asked whether an application could be sent at all.

## What was measured

On a real PostgreSQL carrying the repository's own policies, and in a real browser:

- **Send was refused.** `submitApplication` asked for the saved row back. A stranger may add an application and may not read one, so the database refused the whole insert: "new row violates row-level security policy". The same insert without the question is taken.
- **A row that did land belonged to nobody.** The form names the door and no owner, so the landlord read 0 of 2.
- **The boxes could not be read.** The app's theme repaints every input's background on the dark themes and wins over the form's own.
- **Nothing told him.** The bell counts nine kinds of arrival and an application was not one.
- **The tab and the Poe Properties app are the same module**: one front page, one set of listings, one form, one database.

## Impact

Every signed-out applicant was refused, whatever the screen in front of them. The application of December 20 was most likely never saved, and that person must be asked to send it again.

## Decision

- **Send asks for nothing back.** The phone makes the application's id, so the exact street still opens to the person who applied.
- **The database says whose it is** (0355): from the door it names, else Poe Properties. What the sender claims is not used, and none arrives already decided. Rows with no owner are given their door's.
- **It rings.** A new application is an arrival on the bell and the badge, and opens Applications. Opening the tab clears it.
- **The Applications tab** of DR-2119 ships here. It tells the bell by event name alone: a first draft imported the bell, which brought the lesson library with it and slowed the app's opening from 3 to 15 seconds in test (DR-1597 had said so).
- **A send that fails keeps every answer** and says so beside Send. Before, the form was replaced by "Nothing was lost" and the answers were gone; Christina met it at 10:36 that night.
- **The form keeps its own paper and ink** on every theme.
- **1508 Holly Hill is in Champaign** (0356), that door only, and its area map is placed again after the deploy.

## Verification

- `0355-application-reaches-landlord-smoke.sql`, now in the door-work job: signed out, an application is taken; a sender claiming another owner and an approval gets neither; the landlord reads both and decides one; another landlord reads none. With the trigger off it fails.
- `an-application-reaches-the-landlord.test.js` and DR-2119's 11 cases.
- In Chromium at 412 px, signed out, all 66 fields filled and sent on the night, midnight and light themes: "Your application is in", worst contrast in the boxes 18.9 to 1.
- `0356-holly-hill-town-smoke.sql`: run twice beside three other doors, one changed. It failed on the first draft, whose pattern matched nothing.

## Not done, and why

- **Not seen on the live database**, which this session cannot reach. `re-review: 2026-12-23`, on the next real application.
- **A closed phone does not ring.** Phone push is off for every kind (`push-outbox-drain.yml`). `re-review: 2026-12-29`.
- **Approval does not start the tenancy**, and the applicant hears from a person, as DR-2119 records. `re-review: 2026-12-27`.
