# DR-2310 — Every property at once, and the app reminds by itself

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-1530 (every door at once, to read), DR-2301 (tell us early), DR-2303 (a handoff is part of done), DR-2309 (one row of tabs)

## Context

"Should we have a property-wide location where we can discuss things about whatever? There are times where I want to just do a blanketed whatever across all properties." "Send every tenant this message... send every whoever is whoever... or have our managers do that, or 1099 workers... and the tenants to us." "Make sure that each tenant can't talk to each other... everyone in the household can." "Automatically trigger things if we don't show any money that came in, or that anybody put any information in."

## What was measured

- Overview reads every home at once, and Documents sends one paper to every tenant. Messages, jobs and notes were written one home at a time, on whichever home was open.
- Nothing sent anything by itself. There was no talk among owners, managers and workers that was not tied to one home.
- A household already shares its home's Messages, and no other home reads it.

## Impact

Telling eight homes the water is off took eight homes opened and eight messages typed. A missing payment was noticed when somebody remembered to look.

## Decision

1. **"Every property" is the first choice in the property list.** Inside, one row of tabs: Tell everyone, Team talk, A job on every home, A note on every home, Automatic, and the way to a paper for every tenant.
2. **One message, a private copy in each home.** Everyone in that home reads and answers it; no home sees another. Those not signed in are texted one at a time, never as a group, which would show tenants each other.
3. **Who writes to whom.** Owners and managers: anyone. Workers: us, or the whole team, not the tenants, because we tell tenants ourselves (his earlier word on workers' guesses alarming people). Tenants: us and their own household.
4. **The app watches seven things:** rent coming, rent we do not show, a promised rest, a form not filled out, a lease ending; and to us, a tenant waiting and a quiet job. The words and days are the family's.
5. **Each starts off, and shows who it would reach today.** Our payment record is not yet complete for every home, so the first one is read by an owner before it goes to a tenant. One tap turns it on, and it runs from then without anybody.
6. **A money reminder says what we show, and asks.** Any payment written down by anyone from the 15th before counts as seen.
7. **Brakes in the database:** 9 to 6 Central, 60 a run, one run at a time, each once ever, off by one switch.

## Verification

The 0375 smoke, from the seat of an owner, manager, worker, two tenants, a household member and a stranger; `every-property-at-once.test.jsx`.

**re-review:** 2027-01-07: which reminders are on, how many were answered, and a phone alert for a tenant's new message, which is not proven yet.
