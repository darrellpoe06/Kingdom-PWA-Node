# DR-2278: The owners and managers are told when someone applies

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-2214 (an application reaches the landlord), DR-0728 (every arrival counted)
- **re-review:** 2026-12-26

## Context

Darrell: *"Tenant or potential tenant says she filled out the form... where is the notification!!!!!!!!!!"*, *"Inside the PoeTech App and the Poe Properties App"*, *"For the management of the location..."*, *"And owners... make sense?"*

## What was measured

Both applications were in the database within the minute. The PoeTech bell counted them among everything else. Poe Properties had no alert of any kind. Opening Applications on one device silenced them there. Nothing sent them to a phone: the queue that would is off.

## Impact

An applicant waits, and the family learns of it from the applicant.

## Decision

1. A bar at the top of both apps says who is waiting and for which home. It stays until each one is answered; opening a page is not an answer.
2. It shows for exactly who may read an application: owners, and a manager given application review.
3. An open app hears it as it lands (0361, realtime), with the one-minute check behind it.
4. `/api/rental-alert` rings their phones once per application. The words name the home, never the person. It needs notifications turned on for that phone.

## Verification

`0361-application-work-smoke.sql` and `an-application-is-seen-whole-and-worked.test.jsx`. The phone alert is not proven until a real phone rings.
