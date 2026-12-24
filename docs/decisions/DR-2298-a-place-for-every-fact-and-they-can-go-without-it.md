# DR-2298 — A place for every fact about a job, and the crew can go without it

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-2293 (a job and its crew)

## Context

"Obviously, sometimes crews have to go without any information... we don't want to stop ourselves from being able to work without certain data points, but at the same time, we want to have the place for all of the data points to be before we do anything. So we want prudence, and we want built-in infrastructure that can allow any of these various scenarios to be able to be managed."

## What was measured

A job carried a title, a note and pictures. How to get in, where to park, and where the water, power and gas shut off had no place, so they lived in people's heads and text messages.

## Impact

A worker drives there without the key, the part or the shutoff, and comes back twice. Or the job waits on a blank that did not need to stop it.

## Decision

1. Each job shows what we know and, in words, what we do not know yet.
2. What belongs to the home (way in, parking, shutoffs, what to be careful of) is kept with the home and is there for the next job. What belongs to the job (will someone be home, best time, what to bring) stays with the job.
3. Nothing is required and nothing here turns off a button. With nothing written down, or when the list cannot be read, the crew can still be sent.
4. The worker's page says the same list, missing things included, so nobody finds out by surprise.
5. How to get in goes only to people doing the job, never to someone only asked to look, and never to a tenant.

## Verification

Migration 0370 and its smoke (nothing known still opens; next job at the home keeps the home's facts; way in hidden from a looker; tenant, stranger and removed worker refused). `they-can-go-without-it.test.jsx`.

**re-review:** 2027-01-24, by what crews still had to find out there.
