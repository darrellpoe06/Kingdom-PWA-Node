# DR-2291: One living record for every tenant, and a landlord who is real

- **Date:** 2026-12-24
- **Status:** Accepted
- **Extends:** DR-2246, DR-2272, DR-2283**
- **re-review:** 2026-12-31

## Context

Darrell: *"We don't want to have our tenants start over each year... we want updated information from them and we want to be able to update them too... collectively as a team."* On applicants, from his own experience: *"between 20 - 40% of applicants will put down a fake or landlord that will help them scam us... because they want them gone."* On the old form: *"you already have the data. Get it from where it is."*

## What was measured

A tenant's new answer erased the old one with no trace, an answer could not be emptied, and nothing said when the record was last looked at. No manager could open it: reading asked for a check mark no invitation carries. The review compared the owner's name with the landlord's, and not the landlord's number with anyone else's. The old form's box asked for a file after its applications were already in.

## Impact

The team could not keep a record current together, and a friend answering as the landlord passed.

## Decision

1. Each tenant has one record (0366). It keeps every change, who made it and when; looking at it with nothing changed is one press; after a year the app says so and offers a text.
2. A manager holding tenant contact on that home reads and corrects it, under their own name.
3. A landlord's number that is also the applicant's, a reference's, an emergency contact's, another applicant's, or under another landlord's name is shown as a question to settle.
4. The caller asks before reading out what was written, finds the owner's number themselves, and weighs the landlord before the last one the most.
5. The old form's box says they are here and there is nothing to upload.

## Verification

`0366-one-living-record-smoke.sql` and `one-living-record.test.jsx`, with made-up people.
