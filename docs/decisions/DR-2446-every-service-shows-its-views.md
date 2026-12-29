# DR-2446: Every service shows how many people watched it

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell, who asked for the views on our own messages
- **Extends:** DR-0622 (the channel's own feed), DR-1045 (the house reads each stream), DR-2425 (The Word), DR-1360 (the house starts every road)

## Context

The app shows YouTube views on a message and can sort by most viewed. The numbers came only from the channel's public feed.

## What was measured

- 39 services had a number, of 939 on the live record (sovereign-read, 2026-12-27).
- The feed carries only the newest few videos. Of its last five runs, two failed.

## Impact

Signed-in people on The Word. YouTube is asked for at most 20 videos a cycle, a second between requests.

## Decision

1. The house server reads each service's own views and likes, on the road and the clock that already read its length.
2. Services never read come first. After that, under two weeks old twice a day, under three months weekly, older monthly.
3. A count YouTube does not give is not written, and never as zero. A video YouTube no longer serves keeps its last count.
4. A video that does not answer waits a day, so it cannot hold the line.
5. The feed keeps running beside it.
6. Past a thousand services the app reads every page of counts, not only the first.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Not yet seen filling on the live record | agent | open: read 2026-12-29, 901 services kept and 1,229 updates, not yet split into length and views; read the count after the first cycles; re-review: 2026-12-31 |
| Signed-out visitors do not see views | agent | open: a public read of the counts beside the public points; re-review: 2027-01-05 |
| Facebook views | Darrell | open: needs a Page admin's sign-in from him, no other road; re-review: 2027-01-10 |

## Verification

`service_views_sync.py --selftest` (12 checks, in CI) and `every-service-shows-its-views.test.js`.
