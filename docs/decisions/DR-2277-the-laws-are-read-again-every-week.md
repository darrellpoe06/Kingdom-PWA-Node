# DR-2277: The laws behind our papers are read again every week

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-2276, DR-0247 (agreed work starts itself)
- **re-review:** 2027-01-06

## Context

Darrell: *"PoeTech should be also perpetually reviewing laws for tenants and landlords etc... built in... make sense?"*

## What was measured

Nothing re-read a law after it was written down. Reading for DR-2276 found a rental fee law starting nine days later that no paper or page here mentioned.

## Impact

A paper that was right when written becomes wrong without anyone here being told.

## Decision

1. `law-watch.yml` opens each law page in `LAW_PAGES` every week and compares it: a newer Public Act, words we rest on now gone, or a page that did not open.
2. The whole Landlord and Tenant Act is one of the pages, so a new section is noticed.
3. The Documents page says what the last reading found. A changed law is an alert. Unread and old are said as such.
4. It edits nothing. A person reads the change, and the registry is updated by hand.

Limits: it covers the pages listed, not every law. City of Champaign and Danville ordinances, radon and lead rules are not watched yet.

## Verification

`the-laws-are-read-every-week.test.js`, the script's own self-test, and a run on the pull request that opens the real pages.

## First real run, 2026-12-24

Five of the six pages were unread and the report did not say why. The reason is kept now: the state's site sends its own certificate without the one that signed it, which a browser fetches and our reader refused. The reader fetches it from the address inside the certificate and reads the page only when the whole chain ends at a trusted root. A watch is not done when it is scheduled; it is done when its first report has been read. The state had also moved its pages: ten links in the app, on the rental, TLC and advocacy pages, led nowhere, and all ten are corrected. One citation was wrong: counseling for minors is 405 ILCS 5/3-550 since 2018, and 3-501, which we cited, is repealed. The rule we teach reads the same in the new section.
