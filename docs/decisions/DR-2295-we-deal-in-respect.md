# DR-2295: We deal in respect, and the owner can see who does not

- **Date:** 2026-12-24
- **Status:** Accepted
- **Extends:** DR-2265 (what your team did)
- **re-review:** 2026-12-31

## Context

Darrell: *"we should be able to use this application to see who the problem is... if it's a manager, we should be able to see that... If it's a tenant talking crazy, slick... we deal in respect, and this is not respect."*

## What was measured

Both sides read the thread, nobody could mark a message on it, and the owner's list of what the team did left the messages out.

## Impact

A manager who talks down to tenants, or a tenant who abuses a manager, was one person's word against another's.

## Decision

1. Whoever can read another person's message can mark it as not respectful, with a word about why, and take it back (0369). The mark is read by its maker and the owners. The writer is not told who made it.
2. People shows the owners each manager, worker and tenant by the same measure: how many messages, which were marked, which hold a word worth a look, and how long a tenant usually waited for the answer. Each message is shown with what was said just before it.
3. The list of words is short and is a reason to read, never a verdict. The owner decides.
4. A person writing one of those words is asked to read it once more. Nothing is blocked.
5. Texts and calls outside the app are not in it, and the page says so.

## Verification

`0369-we-deal-in-respect-smoke.sql` and `we-deal-in-respect.test.jsx`, with made-up people, ordinary sentences included.
