# DR-1878: A stamp matches the clock in your hand

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** surface
**Area:** `app/src/lib/local-when.js`, eleven display sites in `app/src/components/` and `app/src/lib/money-plan.js`, `app/src/__tests__/a-stamp-matches-the-clock-in-your-hand.test.js`
**Sent in by:** Darrell, 2026-12-14, over a screenshot of What you have sent: his phone's time and the timestamps are not the same; he wants them to match. The link was sent at 7:48 PM.
**Pairs with:** DR-0061, DR-0075, DR-0076

## Context

Darrell sent a research link at 7:48 PM Central. The row in What you have sent read `2026-12-15 01:48`: tomorrow's date, six hours ahead.

## What was measured

- `ResearchSection.jsx:163` printed the first sixteen characters of the stored UTC string. The stored value was right; the showing was not.
- The same pattern stood in eleven display sites: the research list, loop health, the observation space, the delay report, recordings, quality and throughput (two), the Big Picture log, unit messages, the OpsBoard run line, the system flow proof line, and the Money plan's last-pushed line.
- Two of them labelled the time UTC. Nine carried no label, so the reader had no way to know.

## Impact

Every evening entry in Central time showed the next day's date. A person checking whether the app took what they just sent saw a time that was not theirs.

## Decision

1. One helper, `localWhen`, shows a stored moment in the device's own zone as `2026-12-14 7:48 PM`. The stored value stays UTC.
2. It follows the device, not a fixed zone, so the stamp matches the phone wherever the phone is.
3. It never invents: text that is not a moment comes back unchanged, and a bare date keeps its day.
4. The eleven display sites use it. A test reads every component and fails if one prints raw stored time again.
5. Not changed, with the why: the three signing screens (`TlcDocumentAcknowledge`, `TlcOnboardingForm`, `TlcOnboardingReadout`) keep the stored record text, because a signature's time is evidence and one value is the signer's own device time. The jobs ledger and document record lines stay labelled UTC. re-review: 2026-12-22.

## Verification

- `a-stamp-matches-the-clock-in-your-hand.test.js`: Darrell's own row reads `2026-12-14 7:48 PM` in Central; summer daylight time, a second zone, a bare date and non-moments are covered.
- Proven to catch: the component sweep failed on the signing screens before they were named as exceptions.
- Lint clean on every changed file.
