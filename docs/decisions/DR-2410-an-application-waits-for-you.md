# DR-2410 — An application waits for you

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (standing: an applicant should not lose what they wrote); the gap named in DR-2392
- **Extends:** DR-2280 (every question on the page), DR-2214 (a failed send loses nothing), DR-2392

## Context

The rental application is long. Someone who closed the page before Send, or whose phone closed it for them, started over.

## What was measured

- The answers lived only while the page was open. Going to look at a home and back kept them; closing did not.
- The form asks for no Social Security number, driver's license or bank account. A test now holds that.

## Impact

Every applicant on a phone. Nothing is sent to us sooner, and nothing they had is taken away.

## Decision

1. What a person writes is kept on their own phone as they write it, and is there when they come back.
2. It says so in plain words: on this phone only, for 14 days, and we do not see it until Send.
3. One tap erases it. Sending erases it. After 14 days it erases itself.
4. The yes that signs is never kept, and picked papers are not: the page says to pick those again.
5. When the landlord fills one in for someone, nothing is kept on the landlord's phone.
6. A phone that keeps nothing still works, and is not told otherwise.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| The other forms (maintenance, move-in checklist) start over when closed | agent | open: the same keeper on each; re-review: 2027-01-05 |

## Verification

`an-application-waits-for-you.test.jsx`: types, closes the door, opens it again, erases it, lets it grow old.
