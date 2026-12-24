# DR-2324 — A past application is the landlord's to open; a manager sees the history

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2274 (who applied and who got it), DR-2315 (what a manager opens is a choice)

## Context

Darrell: "Past applications need to be only able to be opened by landlords... not managers.. unless they apply again and historical accuracy is what we want the management to be able to see... make sense?" Then: "Unless, again, a landlord wants to give all that access... say this is something that we're going to give them perpetually... But usually you only need the historical data when it comes up again, and only to validate the new tenant... process these things in ways where we can protect people's information while we also use systems to work together."

## What was measured

The old form's applications came into the same table as new ones, and a manager allowed to review applications could read every row of it. Someone who applied years ago had their whole application open to whoever manages today.

## Impact

People gave those answers to a landlord to get one home. A manager needs a true history to serve well, and does not need those answers to have it.

## Decision

1. **A past application, one from the old form, opens for the landlord's own family only.** The database refuses the rest; the screen says whose it is to open.
2. **If that person applies again, a manager can open their past one, to check the new one.** It closes when the new one is decided. "The same person" is the same phone or the same email. A name alone opens nothing, since two people can share one.
3. **A landlord may give one manager every past application, standing.** It is off until the landlord turns it on, by name, beside that manager's homes, and it is taken back the same way.
4. **Every opening is written down before anything is shown:** who, when, and which reason. The landlord reads it on the application.
5. **A manager always sees the history:** who applied, for which home, when, where it stood, and whether they got the place. Not their phone, email, answers, or a recorded reason.
6. **Someone new with a tenant's name is not taken for the tenant.** The database compares the numbers and shows neither.
7. Applications sent in the app are unchanged: reviewing them is a manager's work when the owner allows it.

## Verification

`0383-past-applications-smoke.sql` as landlord, manager, another landlord and a stranger; `a-past-application-is-the-landlords.test.jsx` for the screens.
