# DR-2316 — A landlord brings in their own records, from the file they already have

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2248 (past applications), DR-1007 (a landlord gets their own space), DR-2310 (Every property)

## Context

Darrell: "Just like we were able to pull our old records, those 75 records from our old tenants into the application... I want new landlords who want to subscribe to the Poe Properties app or the PoeTech app to be able to import all of their records. So these should already be things that we've already built. However, I want to make sure that those workflows work well and that they're integrated in ways that make sense."

## What was measured

| A new landlord can | Before |
| --- | --- |
| Get their own space and add a home | Yes, one at a time |
| Bring in past applications | Yes, from the old form's file; the button never lit for a landlord with no home yet |
| Bring in homes, tenants, leases, payments, repairs | No. Each one typed |
| Use Excel | Not here; Money already reads it |
| See the home just added in the picker | No: since DR-2310 it showed Every property. The standing journey caught it |

## Impact

The first hour of a new landlord was typing what they already had in a list.

## Decision

1. **Bring in your records**, one page: beside "add a home" for somebody with none, and a tab of Every property after that. Excel or CSV, as it is.
2. **It says what it found, in plain words, and can be corrected:** what each sheet is, and what each column is. A title line above the headings is passed over. Every line lands or is listed with the reason it does not.
3. **All of it or none of it, and nothing twice** (0377). A home, tenant or payment already here is found, not made again. An old payment goes to whoever lived there that day.
4. **A file can be taken back out.** A record somebody has used since stays, and is counted.
5. **Nobody is told.** No message, invitation or reminder comes of it. A column with no place is kept as a note only the family reads. Social Security, license, card and bank account numbers are left out on the device.
6. Applications, pictures and papers keep their own places, named on the page. The number of homes is the plan's own limit, said when it is reached, with nothing half done.

## Verification

- `0377-landlord-import-smoke.sql`: two landlords; any order; twice; a bad line; taking out.
- `a-landlord-brings-in-their-records.test.jsx`: real Excel and CSV files made and read. It caught a CSV beginning "Property" read as a zip.
- Door journeys L2: a new landlord, in a browser, on a real database, brings in a list twice and a payment.
- Not yet proven: a real landlord's own file from another app. Re-review 2027-01-07 with the first one.
