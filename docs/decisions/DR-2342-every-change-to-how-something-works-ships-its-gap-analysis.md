# DR-2342: Every change to how something works ships its gap analysis

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell ("Gap analysis is very important when we're making transitions like this, of course. So that should be a standard operating procedure. Gap analysis and thorough gap analysis.")
- **Extends:** DR-0219 (should, are, gaps, close), DR-2331 (the gap finder), DR-0076 (proven to catch)

## Context

DR-0219 asks for gaps before a thing is called done. Nothing checked that anyone looked, and it did not say how to look when one way of working replaces another.

## What was measured

The same evening, DR-2341 gave each lesson a people's part and its tests were green. Looking for gaps then found five places that still left the people out (the teacher's notes, the copied text, the printed course, the tutor, search), a reader that cut off after about 35 minutes, and two files the service would not have restarted for. No test had named any of them.

## Impact

A record cannot land without saying what it looked at. The next session, person or AI, sees what is still open and on which day it is looked at again.

## Decision

1. **From DR-2341 on, a record that changes how something works carries `## Gaps`:** a table of where it is used, how it was before, and how it is after. "After" is *closed*, or *open* with why and a `re-review:` day. A lesson's own record is not a change of this kind.
2. **How to look, every time:**
   - **Every surface:** where else do these words, this number or this button appear? Search the code for the field, not for the screen.
   - **Every person:** each role, each age, someone new, someone signed out, someone who must not see it.
   - **What was already there:** old rows, old lessons, saved places, links already sent. Do they come along?
   - **What could be lost:** name each thing the old way did, and show the new way doing it.
   - **Every road in:** the other ways the same thing gets made, by hand, by another session, by mail.
   - **When it fails:** the machine is off, the limit is reached, the answer is wrong. What does the person see, and can it go back?
   - **Who watches it** after today, and what tells us it stopped.
3. **A check enforces it:** `decision-chain.test.js` refuses a record with no gap table, and an open gap with no day.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| New decision records | gaps optional, unchecked | closed: the build refuses one without them |
| Records before DR-2341 | no gap table | open: they stand as written; the gap finder watches their work. `re-review: 2027-01-31` |
| Whether a table is honest | a reader's judgment | open: a check can see that it is there, not that it is true. `re-review: 2027-01-31`, read ten against the code |
| CLAUDE.md, read by every session | named DR-0219 only | closed: one line names this rule |

## Verification

The check is proven to catch a missing section, an empty one, and an open gap with no day.
