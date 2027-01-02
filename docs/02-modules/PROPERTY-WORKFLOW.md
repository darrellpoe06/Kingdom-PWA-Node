# The property workflow, start to finish

Who does each step, where in the app, what it writes, and what reads it next. One set of records, seen from Real Estate, Properties and the Poe Properties app. "Working" means in the app and covered by tests; it does not mean every person has used it signed in.

| Step | Who | Where | Written to | Feeds | State |
| --- | --- | --- | --- | --- | --- |
| 1. List a home | Owner | Properties, Doors | `rentals`, `property_photos` | the public listing | Working |
| 2. Apply | Anyone, no account | the home's Apply, a texted link, the code at the door | `rental_applications`, `application_documents` | Applications, the bar in both apps, the owners' and managers' phones | Working; the phone alert waits on a real phone (DR-2278) |
| 3. Evaluate and decide | Owner, or a manager given it | Applications: the calls, the tax record, then the decision | `application_calls`, `rental_applications` | the applicant's own status page, which never gives a reason (DR-2290) | Working (DR-2283); the steps are at the top of Applications |
| 4. Move in | Owner | Applications, "Current tenants" | `rental_tenancies`, `tenancy_details` | the tenant's login, Rent, Messages | With DR-2246 |
| 5. Lease and papers | Owner, then tenant | Documents, Files, My papers | `property_documents`, `property_document_reads`, signatures | the home's history, each paper's record | Working |
| 6. Pay rent | Tenant reports, owner confirms | Rent | `rent_records` | the books, Real Estate | Working; a card payment needs the Stripe key |
| 7. Say what is wrong | Tenant, household, guest, worker | Work, the guest card | `tenant_maintenance_requests` | the Work board | Working |
| 8. Send a worker | Owner or manager | Dispatch | the job, and a text from their own phone | the worker's own list | Working |
| 9. Do the work | 1099 worker | their jobs | `request_documentation`, pictures | the job, the home's history | Working |
| 10. Who fixed what | Owner and manager | under the Work board | reads the clock on each job | who to call next | With DR-2264 |
| 11. What the team did | Owner only | People | reads the same clock, by person | who is on call, a worker or a manager (DR-2289) | With DR-2265 |
| 12. Notes | Everyone on the home | History | `tenancy_notes`, with "family only" | the home's history | Working |

## In the app

The same map is in Poe Properties: "How it works" beside the tabs, and a line at the top of each page (`how-it-works.js`, DR-2701). Who hears a message is read live in Messages. A tab or a bell with no line there fails the build.

## Who manages whom

- **The owner** invites managers and workers, sets what each may do with check marks, changes them later, and takes access away. Taking it away ends it at once (DR-2222).
- **A manager** sees the homes and the parts they were given, and never a note marked family only.
- **A worker** sees the jobs sent to them.
- **A tenant** sees their own home.

The database enforces each of these; the screen only offers what the database allows.

## How the parts connect

- **One home, one record.** Real Estate and Properties read the same `rentals` row, and one rent (DR-2212).
- **Every change keeps its time.** `door_events` stamps rent and work by itself; the history and the worker record read it.
- **Texts go from a person's own phone.** The app writes the message; it does not send it and does not read replies.

## Not built yet

| Gap | What it needs |
| --- | --- |
| A tenant's text becomes a job by itself | A phone number the app can receive on. Until then it is pasted in by hand. `re-review: 2027-01-06` |
| What a repair cost, on the job | A cost box on the job and its place in the books. `re-review: 2026-12-30` |
| A manager invites their own workers | A rule that lets a manager grant only what they hold. `re-review: 2026-12-30` |
