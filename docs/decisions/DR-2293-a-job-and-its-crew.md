# DR-2293: A job and its crew: they see it before they go

- **Date:** 2026-12-24
- **Status:** Accepted
- **Extends:** DR-0837, DR-1594, DR-2289. **Amends:** DR-029 (a room lease may be drafted)**
- **re-review:** 2026-12-31

## Context

Darrell: *"We want our 1099 worker to have thorough understanding of what's going on before they get there... send the information to the potential people doing the work"*, *"add a second 1099 worker... follow-up or to go help... take people out and not allow them to see certain things"*. On leases: *"both ways should work... It's totally unique from a family... we get to decide."*

## What was measured

A tenant could add pictures to a first report and no video. A worker's list carried the words of a job and none of its pictures. The text sent to a worker had no link. A job held one worker, and nobody without a login could look at one. A room lease could not be opened: nothing named a room, and an uncleared checklist refused the page.

## Impact

The right person could not be chosen from the facts, and the person sent arrived to find out what the job was.

## Decision

1. Everyone on a job, or asked to look at it, is on its crew (0367): only looking, doing it, extra hands, or follow-up. Each has three switches: this job's pictures and video, what was done at the home before, and documenting it.
2. Each gets a link to that one job, with no login. It never carries the tenant's name or number, the rent, or a message. They answer: can they, how much, when.
3. Taken off, the job closes to them at once and the history keeps that they were there. Losing all access to Poe Properties takes them off every job.
4. A signed-in worker finds the job, with its pictures, in My work orders.
5. A lease is for one family and the whole home, or for one co-renter and one room with the utilities in it. The landlord chooses each time. A room lease names what the city, the insurer and counsel must be asked before it is signed; switching a home to by-the-room is still held by the checklist.

## Verification

`0367-a-job-and-its-crew-smoke.sql` and `a-job-and-its-crew.test.jsx`, with made-up people.
