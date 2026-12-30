# DR-2271: Each reward opens its exam, soonest crown first

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-1440 (courses earn crowns), DR-1434 (exams owed), DR-2269
- **re-review:** 2027-01-06

## Context

Darrell, over his crowns: *"These should be clickable links to test on the ones that give the rewards!!"* and *"Listed in chronological order of what can get crowns first... to last..."*

## What was measured

The rewards were plain labels: five boxes, none a button. A course read in full and one exam short of its crown did not say which exam. "100%" broke across two lines beside a long title.

## Impact

A learner one exam from a crown could not see it or reach it from the place that shows crowns.

## Decision

1. **Next crowns, soonest first.** Every course not crowned, ordered by steps left: a lesson to read is a step, an exam to pass is a step. Five on the page, the rest open below in the same order.
2. Each row is one button to its next step: the exam still to pass, else the next lesson to read. A crown short of 100% opens the exam that is short. A full crown opens its course.
3. On another learner's record the names stand and the exams are not doors.

## Verification

`rewards-open-their-exams.test.jsx`: the order, what each row says is left, and where each button goes.
