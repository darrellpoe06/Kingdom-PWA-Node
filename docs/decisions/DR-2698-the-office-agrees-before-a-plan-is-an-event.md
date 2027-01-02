# DR-2698: The office agrees before a plan is an event

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (migration 0514, the church calendar, the flyer reader, Events in the Love Corner)
- **Type:** feature
**Area:** `0514-the-office-agrees-before-a-plan-is-an-event.sql`, `scripts/church-days/read_days.py`, `WaitingForTheOffice.jsx`, `LiveCalendar.jsx`, `ComesAround.jsx`, `CalendarThing.jsx`, `swipe.js`, `ChurchHome.jsx`
**Asked for by:** Darrell, 2027-01-02, 11:29 to 11:51 AM Central.
**Changes:** DR-2630 point 2 and DR-2667 point 4 (what is read from a flyer goes on by itself), DR-2618 (Events stays as it was), DR-2634 (may be coming again)
**Pairs with:** DR-2700

## Context

"Make sure that our calendar of events pops up here." "Is this this year or last year?... don't make people believe things are happening." Christina: the office has to approve it, and may prepare papers just in case. "You got to make sure that it's agreed to by the office staff." And swipe to change the month.

## What was measured

A flyer's day was worked out by the program and put in front of the public with nobody at the church asked. Events at the bottom of the Love Corner opened the older page, not the calendar.

## Decision

1. **A flyer, an email or a paper is a plan, not an event.** A day still to come read from a flyer alone waits. Only the office sees it, with what it was read from and why it is asked.
2. **The office answers:** yes, it is happening; yes, on another day; or no. Yes puts it on. No keeps it off, and reading the flyer again does not ask twice.
3. **Said by the church to everybody is different.** A day the church wrote out in full on its own site or sent to its whole list goes on, and each event says how we know.
4. **What is past is told as past.** "What was done in this month before" says so, and something can be marked as one time only.
5. **Events opens the calendar.** The older tools are all still there, one tap under it.
6. **Swipe left or right changes the month.** The arrows stay.

## Impact

Nobody comes to a dark church because a program read a flyer.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The calendar in every app, and Events in the Love Corner | done |
| Every person | The office answers; everybody else sees only what is agreed | done |
| Every road in | Flyer, site, email, and the office by hand | done |
| Not in the app yet | The office's phone ringing when a plan waits | open: agent; re-review: 2027-01-05 |
| Not in the app yet | Whether an event a ministry leader adds also waits for the office | open: Darrell; re-review: 2027-01-05 |
| What was already there | The arrows, flyers, ministries, every older tool under Events | kept |
| What could be lost | Nothing: a plan that waits is kept, and a no is written down | done |
| When it fails | It stays off the public calendar | done |
| Who watches it | The 0514 smoke, the reader's own test, `the-office-agrees-first.test.jsx` | done |
| Signed in as them | The office answers its first question | open; re-review: 2027-01-05 |

## Verification

The smoke runs as the office, a leader, a member and a visitor. The four older calendar smokes still pass.
